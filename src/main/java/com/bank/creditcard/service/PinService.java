package com.bank.creditcard.service;

import com.bank.creditcard.dto.PinChangeRequestDTO;
import com.bank.creditcard.dto.PinChangeResponseDTO;
import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.PinAudit;
import com.bank.creditcard.exception.InvalidCardException;
import com.bank.creditcard.exception.InvalidDocumentException;
import com.bank.creditcard.exception.InvalidPinException;
import com.bank.creditcard.exception.TooManyPinAttemptsException;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.repository.PinAuditRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Handles mandatory first-time PIN changes with pessimistic row locking,
 * BCrypt verification, identity document matching, failed-attempt protection,
 * and audit logging without ever persisting or logging plaintext PINs.
 */
@Service
public class PinService {

	private static final Pattern CARD_NUMBER_PATTERN = Pattern.compile("^[0-9]{16}$");
	private static final Pattern PIN_PATTERN = Pattern.compile("^[0-9]{4}$");

	private static final String ACTION_PIN_CHANGE = "PIN_CHANGE";
	private static final String STATUS_SUCCESS = "SUCCESS";
	private static final String STATUS_FAILED = "FAILED";

	private final CreditCardRepository creditCardRepository;
	private final PinAuditRepository pinAuditRepository;
	private final PasswordEncoder passwordEncoder;
	private final CardNumberGenerator cardNumberGenerator;
	private final int maxFailedAttempts;

	public PinService(
			CreditCardRepository creditCardRepository,
			PinAuditRepository pinAuditRepository,
			PasswordEncoder passwordEncoder,
			CardNumberGenerator cardNumberGenerator,
			@Value("${app.security.max-pin-attempts:5}") int maxFailedAttempts
	) {
		this.creditCardRepository = creditCardRepository;
		this.pinAuditRepository = pinAuditRepository;
		this.passwordEncoder = passwordEncoder;
		this.cardNumberGenerator = cardNumberGenerator;
		this.maxFailedAttempts = maxFailedAttempts;
	}

	/**
	 * Performs the one-time PIN change for a newly approved credit card.
	 *
	 * <p>{@code noRollbackFor} ensures that incremented failed-attempt counters
	 * and {@code FAILED} audit entries are committed even when verification fails
	 * and throws a business exception.
	 */
	@Transactional(noRollbackFor = {
			InvalidPinException.class,
			InvalidDocumentException.class,
			TooManyPinAttemptsException.class
	})
	public PinChangeResponseDTO changeInitialPin(PinChangeRequestDTO request) {
		// 1. Validate card number format.
		if (request == null || request.getCardNumber() == null
				|| !CARD_NUMBER_PATTERN.matcher(request.getCardNumber()).matches()) {
			throw new InvalidCardException("Card number must be exactly 16 digits", HttpStatus.BAD_REQUEST);
		}

		// 2. Load card with pessimistic write lock to prevent concurrent first-time PIN changes.
		CreditCard card = creditCardRepository.findByCardNumberForUpdate(request.getCardNumber())
				.orElseThrow(() -> new InvalidCardException(
						"Credit card not found",
						HttpStatus.NOT_FOUND
				));

		// 3. Ensure first-time PIN change is still pending.
		if (!card.isFirstTimeLogin()) {
			throw new InvalidCardException(
					"First-time PIN change has already been completed for this card.",
					HttpStatus.CONFLICT
			);
		}

		// Enforce configurable failed-attempt protection before verifying secrets.
		if (card.getFailedPinAttempts() >= maxFailedAttempts) {
			recordAudit(card.getCardId(), STATUS_FAILED);
			throw new TooManyPinAttemptsException(
					"Too many failed PIN change attempts. Please contact customer support."
			);
		}

		// 4. Verify temporary PIN format and hash via BCrypt.matches().
		String temporaryPin = request.getTemporaryPin();
		if (temporaryPin == null || !PIN_PATTERN.matcher(temporaryPin).matches()
				|| !passwordEncoder.matches(temporaryPin, card.getPinHash())) {
			handleFailedVerification(card);
			throw new InvalidPinException("Invalid temporary PIN");
		}

		// 5. Verify identity document number using constant-time byte comparison.
		if (!matchesDocumentNumber(card.getCustomer().getDocumentNumber(), request.getDocumentNumber())) {
			handleFailedVerification(card);
			throw new InvalidDocumentException("Identity document verification failed");
		}

		// 6. Validate new PIN is exactly four digits.
		String newPin = request.getNewPin();
		if (newPin == null || !PIN_PATTERN.matcher(newPin).matches()) {
			recordAudit(card.getCardId(), STATUS_FAILED);
			throw new InvalidPinException("New PIN must be exactly 4 digits");
		}

		// 7. Confirm newPin and confirmPin match.
		if (!newPin.equals(request.getConfirmPin())) {
			recordAudit(card.getCardId(), STATUS_FAILED);
			throw new InvalidPinException("New PIN and confirm PIN do not match");
		}

		// 8. Prevent reuse of the temporary PIN.
		if (newPin.equals(temporaryPin) || passwordEncoder.matches(newPin, card.getPinHash())) {
			recordAudit(card.getCardId(), STATUS_FAILED);
			throw new InvalidPinException("New PIN must be different from the temporary PIN");
		}

		// 9–12. Hash new PIN with BCrypt, replace old hash (invalidating temporary PIN),
		//       mark firstTimeLogin false, and reset failed-attempt counter.
		String newPinHash = passwordEncoder.encode(newPin);
		card.setPinHash(newPinHash);
		card.setFirstTimeLogin(false);
		card.setFailedPinAttempts(0);

		// 13. Persist updated card.
		CreditCard savedCard = creditCardRepository.save(card);

		// 14. Create success audit record (never stores plaintext or hashed PINs).
		recordAudit(savedCard.getCardId(), STATUS_SUCCESS);

		// 15. Return safe success response.
		return PinChangeResponseDTO.builder()
				.maskedCardNumber(cardNumberGenerator.maskCardNumber(savedCard.getCardNumber()))
				.status(STATUS_SUCCESS)
				.message("PIN changed successfully. First-time setup is complete.")
				.firstTimeLogin(savedCard.isFirstTimeLogin())
				.updatedAt(savedCard.getUpdatedAt())
				.build();
	}

	private void handleFailedVerification(CreditCard card) {
		int updatedAttempts = card.getFailedPinAttempts() + 1;
		card.setFailedPinAttempts(updatedAttempts);
		creditCardRepository.save(card);
		recordAudit(card.getCardId(), STATUS_FAILED);

		if (updatedAttempts >= maxFailedAttempts) {
			throw new TooManyPinAttemptsException(
					"Too many failed PIN change attempts. Please contact customer support."
			);
		}
	}

	private void recordAudit(UUID cardId, String status) {
		PinAudit audit = PinAudit.builder()
				.cardId(cardId)
				.action(ACTION_PIN_CHANGE)
				.timestamp(Instant.now())
				.status(status)
				.build();
		pinAuditRepository.save(audit);
	}

	private boolean matchesDocumentNumber(String storedDocumentNumber, String providedDocumentNumber) {
		if (storedDocumentNumber == null || providedDocumentNumber == null) {
			return false;
		}
		String normalizedStored = storedDocumentNumber.trim().toUpperCase(Locale.ROOT);
		String normalizedProvided = providedDocumentNumber.trim().toUpperCase(Locale.ROOT);
		return MessageDigest.isEqual(
				normalizedStored.getBytes(StandardCharsets.UTF_8),
				normalizedProvided.getBytes(StandardCharsets.UTF_8)
		);
	}
}

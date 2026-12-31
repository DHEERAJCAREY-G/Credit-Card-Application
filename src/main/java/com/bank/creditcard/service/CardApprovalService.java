package com.bank.creditcard.service;

import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.CreditCardApplication;
import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.bank.creditcard.exception.UnsupportedCreditScoreException;
import com.bank.creditcard.repository.ApplicationRepository;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import com.bank.creditcard.util.PinGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Evaluates a customer's credit score against the exact approval rules and issues
 * a mock credit card with a BCrypt-hashed temporary PIN for approved applications.
 */
@Service
@RequiredArgsConstructor
public class CardApprovalService {

	private static final int MAX_CARD_NUMBER_ATTEMPTS = 10;

	private static final BigDecimal PLATINUM_LIMIT = new BigDecimal("40000.00");
	private static final BigDecimal GOLD_LIMIT = new BigDecimal("20000.00");
	private static final BigDecimal VISA_LIMIT = new BigDecimal("10000.00");

	private static final String DOCUMENTS_REQUIRED_MESSAGE =
			"Additional documents are required to process this credit card application.";

	private final CreditCardRepository creditCardRepository;
	private final ApplicationRepository applicationRepository;
	private final CardNumberGenerator cardNumberGenerator;
	private final PinGenerator pinGenerator;
	private final PasswordEncoder passwordEncoder;

	/**
	 * Applies the exact approval decision rules for the provided credit score.
	 *
	 * @throws UnsupportedCreditScoreException when the score does not match 500, 300, 150, or 50
	 */
	@Transactional
	public ApprovalResult processApproval(CreditCardApplication application, int creditScore) {
		if (application == null) {
			throw new IllegalArgumentException("Application must not be null");
		}

		return switch (creditScore) {
			case 500 -> approveApplication(application, creditScore, CardType.PLATINUM, PLATINUM_LIMIT);
			case 300 -> approveApplication(application, creditScore, CardType.GOLD, GOLD_LIMIT);
			case 150 -> approveApplication(application, creditScore, CardType.VISA, VISA_LIMIT);
			case 50 -> markDocumentsRequired(application, creditScore);
			default -> throw new UnsupportedCreditScoreException(
					"Unsupported credit score for approval decision: " + creditScore
			);
		};
	}

	private ApprovalResult approveApplication(
			CreditCardApplication application,
			int creditScore,
			CardType cardType,
			BigDecimal creditLimit
	) {
		String cardNumber = generateUniqueCardNumber();
		String temporaryPin = pinGenerator.generateTemporaryPin();
		String pinHash = passwordEncoder.encode(temporaryPin);

		String message = String.format(
				"Application approved for %s card with a credit limit of %s USD.",
				cardType,
				creditLimit.toPlainString()
		);

		application.setCreditScore(creditScore);
		application.setStatus(ApplicationStatus.APPROVED);
		application.setApprovedCardType(cardType);
		application.setApprovedCreditLimit(creditLimit);
		application.setRemarks(message);
		CreditCardApplication savedApplication = applicationRepository.save(application);

		CreditCard card = CreditCard.builder()
				.customer(savedApplication.getCustomer())
				.application(savedApplication)
				.cardNumber(cardNumber)
				.cardType(cardType)
				.creditLimit(creditLimit)
				.pinHash(pinHash)
				.firstTimeLogin(true)
				.failedPinAttempts(0)
				.build();
		CreditCard savedCard = creditCardRepository.save(card);

		// Never log cardNumber or temporaryPin.
		return new ApprovalResult(savedApplication, savedCard, temporaryPin, message);
	}

	private ApprovalResult markDocumentsRequired(CreditCardApplication application, int creditScore) {
		application.setCreditScore(creditScore);
		application.setStatus(ApplicationStatus.DOCUMENTS_REQUIRED);
		application.setApprovedCardType(null);
		application.setApprovedCreditLimit(null);
		application.setRemarks(DOCUMENTS_REQUIRED_MESSAGE);
		CreditCardApplication savedApplication = applicationRepository.save(application);

		return new ApprovalResult(savedApplication, null, null, DOCUMENTS_REQUIRED_MESSAGE);
	}

	private String generateUniqueCardNumber() {
		for (int attempt = 0; attempt < MAX_CARD_NUMBER_ATTEMPTS; attempt++) {
			String candidate = cardNumberGenerator.generateCardNumber();
			if (!creditCardRepository.existsByCardNumber(candidate)) {
				return candidate;
			}
		}
		throw new IllegalStateException("Unable to generate a unique card number after maximum attempts");
	}

	/**
	 * Carries the persisted application decision and, for approved applications,
	 * the newly issued card and transient one-time temporary PIN.
	 */
	public record ApprovalResult(
			CreditCardApplication application,
			CreditCard issuedCard,
			String temporaryPin,
			String message
	) {
	}
}

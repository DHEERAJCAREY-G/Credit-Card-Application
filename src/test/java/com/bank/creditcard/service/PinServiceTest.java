package com.bank.creditcard.service;

import com.bank.creditcard.dto.PinChangeRequestDTO;
import com.bank.creditcard.dto.PinChangeResponseDTO;
import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.entity.PinAudit;
import com.bank.creditcard.exception.InvalidCardException;
import com.bank.creditcard.exception.InvalidDocumentException;
import com.bank.creditcard.exception.InvalidPinException;
import com.bank.creditcard.exception.TooManyPinAttemptsException;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.repository.PinAuditRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PinServiceTest {

	private static final String CARD_NUMBER = "0000123456789012";
	private static final String TEMP_PIN = "1234";
	private static final String NEW_PIN = "5678";
	private static final String DOC_NUMBER = "TEST12345";

	@Mock
	private CreditCardRepository creditCardRepository;

	@Mock
	private PinAuditRepository pinAuditRepository;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private CardNumberGenerator cardNumberGenerator;

	private PinService pinService;
	private CreditCard card;

	@BeforeEach
	void setUp() {
		pinService = new PinService(
				creditCardRepository,
				pinAuditRepository,
				passwordEncoder,
				cardNumberGenerator,
				3
		);

		Customer customer = Customer.builder()
				.customerId(UUID.randomUUID())
				.documentNumber(DOC_NUMBER)
				.build();

		card = CreditCard.builder()
				.cardId(UUID.randomUUID())
				.customer(customer)
				.cardNumber(CARD_NUMBER)
				.pinHash("$2a$10$tempHash")
				.firstTimeLogin(true)
				.failedPinAttempts(0)
				.updatedAt(Instant.now())
				.build();
	}

	@Test
	void changeInitialPin_shouldRejectInvalidCardNumberFormat() {
		PinChangeRequestDTO request = buildRequest("12345", TEMP_PIN, DOC_NUMBER, NEW_PIN, NEW_PIN);

		InvalidCardException ex = assertThrows(InvalidCardException.class, () -> pinService.changeInitialPin(request));
		assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
	}

	@Test
	void changeInitialPin_shouldReturnNotFoundWhenCardMissing() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.empty());
		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, DOC_NUMBER, NEW_PIN, NEW_PIN);

		InvalidCardException ex = assertThrows(InvalidCardException.class, () -> pinService.changeInitialPin(request));
		assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
	}

	@Test
	void changeInitialPin_shouldRejectInvalidTemporaryPinAndAuditFailure() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches("9999", "$2a$10$tempHash")).thenReturn(false);

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, "9999", DOC_NUMBER, NEW_PIN, NEW_PIN);

		assertThrows(InvalidPinException.class, () -> pinService.changeInitialPin(request));
		assertEquals(1, card.getFailedPinAttempts());
		verify(creditCardRepository).save(card);
		verifyAudit("FAILED");
	}

	@Test
	void changeInitialPin_shouldRejectInvalidIdentityDocumentAndAuditFailure() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches(TEMP_PIN, "$2a$10$tempHash")).thenReturn(true);

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, "WRONG999", NEW_PIN, NEW_PIN);

		assertThrows(InvalidDocumentException.class, () -> pinService.changeInitialPin(request));
		assertEquals(1, card.getFailedPinAttempts());
		verifyAudit("FAILED");
	}

	@Test
	void changeInitialPin_shouldRejectNewPinMismatch() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches(TEMP_PIN, "$2a$10$tempHash")).thenReturn(true);

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, DOC_NUMBER, NEW_PIN, "9999");

		assertThrows(InvalidPinException.class, () -> pinService.changeInitialPin(request));
		verifyAudit("FAILED");
	}

	@Test
	void changeInitialPin_shouldRejectReusingTemporaryPin() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches(TEMP_PIN, "$2a$10$tempHash")).thenReturn(true);

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, DOC_NUMBER, TEMP_PIN, TEMP_PIN);

		assertThrows(InvalidPinException.class, () -> pinService.changeInitialPin(request));
		verifyAudit("FAILED");
	}

	@Test
	void changeInitialPin_shouldSucceedUpdateCardAndCreateSuccessAudit() {
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches(TEMP_PIN, "$2a$10$tempHash")).thenReturn(true);
		when(passwordEncoder.matches(NEW_PIN, "$2a$10$tempHash")).thenReturn(false);
		when(passwordEncoder.encode(NEW_PIN)).thenReturn("$2a$10$newHash");
		when(creditCardRepository.save(any(CreditCard.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(cardNumberGenerator.maskCardNumber(CARD_NUMBER)).thenReturn("************9012");

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, "test12345", NEW_PIN, NEW_PIN);
		PinChangeResponseDTO response = pinService.changeInitialPin(request);

		assertEquals("SUCCESS", response.getStatus());
		assertEquals("************9012", response.getMaskedCardNumber());
		assertFalse(response.isFirstTimeLogin());
		assertFalse(card.isFirstTimeLogin());
		assertEquals("$2a$10$newHash", card.getPinHash());
		assertEquals(0, card.getFailedPinAttempts());
		verifyAudit("SUCCESS");
	}

	@Test
	void changeInitialPin_shouldRejectSecondAttemptWithConflict() {
		card.setFirstTimeLogin(false);
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, TEMP_PIN, DOC_NUMBER, NEW_PIN, NEW_PIN);

		InvalidCardException ex = assertThrows(InvalidCardException.class, () -> pinService.changeInitialPin(request));
		assertEquals(HttpStatus.CONFLICT, ex.getStatus());
	}

	@Test
	void changeInitialPin_shouldLockOutAfterMaxFailedAttempts() {
		card.setFailedPinAttempts(2);
		when(creditCardRepository.findByCardNumberForUpdate(CARD_NUMBER)).thenReturn(Optional.of(card));
		when(passwordEncoder.matches("9999", "$2a$10$tempHash")).thenReturn(false);

		PinChangeRequestDTO request = buildRequest(CARD_NUMBER, "9999", DOC_NUMBER, NEW_PIN, NEW_PIN);

		assertThrows(TooManyPinAttemptsException.class, () -> pinService.changeInitialPin(request));
		assertEquals(3, card.getFailedPinAttempts());
		verifyAudit("FAILED");
	}

	private void verifyAudit(String expectedStatus) {
		ArgumentCaptor<PinAudit> captor = ArgumentCaptor.forClass(PinAudit.class);
		verify(pinAuditRepository).save(captor.capture());
		PinAudit savedAudit = captor.getValue();
		assertEquals(card.getCardId(), savedAudit.getCardId());
		assertEquals("PIN_CHANGE", savedAudit.getAction());
		assertEquals(expectedStatus, savedAudit.getStatus());
	}

	private PinChangeRequestDTO buildRequest(
			String cardNumber,
			String tempPin,
			String documentNumber,
			String newPin,
			String confirmPin
	) {
		return PinChangeRequestDTO.builder()
				.cardNumber(cardNumber)
				.temporaryPin(tempPin)
				.documentNumber(documentNumber)
				.newPin(newPin)
				.confirmPin(confirmPin)
				.build();
	}
}

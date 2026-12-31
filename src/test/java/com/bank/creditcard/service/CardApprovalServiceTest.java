package com.bank.creditcard.service;

import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.CreditCardApplication;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.bank.creditcard.exception.UnsupportedCreditScoreException;
import com.bank.creditcard.repository.ApplicationRepository;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import com.bank.creditcard.util.PinGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CardApprovalServiceTest {

	@Mock
	private CreditCardRepository creditCardRepository;

	@Mock
	private ApplicationRepository applicationRepository;

	@Mock
	private CardNumberGenerator cardNumberGenerator;

	@Mock
	private PinGenerator pinGenerator;

	@Mock
	private PasswordEncoder passwordEncoder;

	@InjectMocks
	private CardApprovalService cardApprovalService;

	private CreditCardApplication application;

	@BeforeEach
	void setUp() {
		Customer customer = Customer.builder()
				.customerId(UUID.randomUUID())
				.fullName("Demo User")
				.build();
		application = CreditCardApplication.builder()
				.applicationId(UUID.randomUUID())
				.customer(customer)
				.status(ApplicationStatus.PENDING)
				.build();
	}

	@Test
	void processApproval_shouldApprovePlatinumForScore500() {
		stubApprovedCardGeneration("0000123456789012", "0042", "$2a$10$hashedPin");

		CardApprovalService.ApprovalResult result = cardApprovalService.processApproval(application, 500);

		assertEquals(ApplicationStatus.APPROVED, result.application().getStatus());
		assertEquals(CardType.PLATINUM, result.application().getApprovedCardType());
		assertEquals(new BigDecimal("40000.00"), result.application().getApprovedCreditLimit());
		assertNotNull(result.issuedCard());
		assertEquals("0000123456789012", result.issuedCard().getCardNumber());
		assertEquals("$2a$10$hashedPin", result.issuedCard().getPinHash());
		assertTrue(result.issuedCard().isFirstTimeLogin());
		assertEquals("0042", result.temporaryPin());
	}

	@Test
	void processApproval_shouldApproveGoldForScore300() {
		stubApprovedCardGeneration("1111222233334444", "1234", "$2a$10$hashedGold");

		CardApprovalService.ApprovalResult result = cardApprovalService.processApproval(application, 300);

		assertEquals(ApplicationStatus.APPROVED, result.application().getStatus());
		assertEquals(CardType.GOLD, result.application().getApprovedCardType());
		assertEquals(new BigDecimal("20000.00"), result.application().getApprovedCreditLimit());
		assertNotNull(result.issuedCard());
	}

	@Test
	void processApproval_shouldApproveVisaForScore150() {
		stubApprovedCardGeneration("5555666677778888", "0987", "$2a$10$hashedVisa");

		CardApprovalService.ApprovalResult result = cardApprovalService.processApproval(application, 150);

		assertEquals(ApplicationStatus.APPROVED, result.application().getStatus());
		assertEquals(CardType.VISA, result.application().getApprovedCardType());
		assertEquals(new BigDecimal("10000.00"), result.application().getApprovedCreditLimit());
		assertNotNull(result.issuedCard());
	}

	@Test
	void processApproval_shouldRequireDocumentsForScore50WithoutGeneratingCard() {
		when(applicationRepository.save(any(CreditCardApplication.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		CardApprovalService.ApprovalResult result = cardApprovalService.processApproval(application, 50);

		assertEquals(ApplicationStatus.DOCUMENTS_REQUIRED, result.application().getStatus());
		assertNull(result.application().getApprovedCardType());
		assertNull(result.application().getApprovedCreditLimit());
		assertNull(result.issuedCard());
		assertNull(result.temporaryPin());
		verify(creditCardRepository, never()).save(any(CreditCard.class));
		verify(pinGenerator, never()).generateTemporaryPin();
	}

	@Test
	void processApproval_shouldThrowForUnsupportedStoredScore() {
		assertThrows(
				UnsupportedCreditScoreException.class,
				() -> cardApprovalService.processApproval(application, 420)
		);
		verify(creditCardRepository, never()).save(any(CreditCard.class));
		verify(applicationRepository, never()).save(any(CreditCardApplication.class));
	}

	@Test
	void processApproval_shouldRetryWhenGeneratedCardNumberAlreadyExists() {
		when(cardNumberGenerator.generateCardNumber())
				.thenReturn("0000000000000001", "0000000000000002");
		when(creditCardRepository.existsByCardNumber("0000000000000001")).thenReturn(true);
		when(creditCardRepository.existsByCardNumber("0000000000000002")).thenReturn(false);
		when(pinGenerator.generateTemporaryPin()).thenReturn("0009");
		when(passwordEncoder.encode("0009")).thenReturn("$2a$10$uniqueHash");
		when(applicationRepository.save(any(CreditCardApplication.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));
		when(creditCardRepository.save(any(CreditCard.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		CardApprovalService.ApprovalResult result = cardApprovalService.processApproval(application, 500);

		assertEquals("0000000000000002", result.issuedCard().getCardNumber());
		verify(cardNumberGenerator, times(2)).generateCardNumber();
	}

	private void stubApprovedCardGeneration(String cardNumber, String tempPin, String hashedPin) {
		when(cardNumberGenerator.generateCardNumber()).thenReturn(cardNumber);
		when(creditCardRepository.existsByCardNumber(cardNumber)).thenReturn(false);
		when(pinGenerator.generateTemporaryPin()).thenReturn(tempPin);
		when(passwordEncoder.encode(tempPin)).thenReturn(hashedPin);
		when(applicationRepository.save(any(CreditCardApplication.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));
		when(creditCardRepository.save(any(CreditCard.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));
	}
}

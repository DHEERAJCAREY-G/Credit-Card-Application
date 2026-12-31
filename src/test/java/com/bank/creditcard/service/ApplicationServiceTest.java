package com.bank.creditcard.service;

import com.bank.creditcard.dto.ApplicationRequestDTO;
import com.bank.creditcard.dto.ApplicationResponseDTO;
import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.CreditCardApplication;
import com.bank.creditcard.entity.CreditScore;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.bank.creditcard.enums.DocumentType;
import com.bank.creditcard.exception.ApplicationNotFoundException;
import com.bank.creditcard.exception.DuplicateApplicationException;
import com.bank.creditcard.repository.ApplicationRepository;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.repository.CustomerRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

	@Mock
	private CustomerRepository customerRepository;

	@Mock
	private ApplicationRepository applicationRepository;

	@Mock
	private CreditCardRepository creditCardRepository;

	@Mock
	private CreditScoreService creditScoreService;

	@Mock
	private CardApprovalService cardApprovalService;

	@Mock
	private CardNumberGenerator cardNumberGenerator;

	@Mock
	private EmailVerificationService emailVerificationService;

	private ApplicationRequestDTO request;

	@BeforeEach
	void setUp() {
		request = ApplicationRequestDTO.builder()
				.fullName("Demo User")
				.email("Demo@Example.com")
				.phoneNumber("9000000000")
				.dateOfBirth(LocalDate.of(2000, 1, 1))
				.address("Hyderabad")
				.employmentType("SALARIED")
				.employerName("Example Technologies")
				.annualSalary(new BigDecimal("250000"))
				.existingCardCount(1)
				.documentType(DocumentType.PASSPORT)
				.documentNumber("test12345")
				.build();
	}

	@Test
	void submitApplication_shouldApproveAndExposeTempCredentialsInDevMode() {
		ApplicationService service = new ApplicationService(
				customerRepository,
				applicationRepository,
				creditCardRepository,
				creditScoreService,
				cardApprovalService,
				cardNumberGenerator,
				emailVerificationService,
				true,
				true
		);

		UUID customerId = UUID.randomUUID();
		UUID applicationId = UUID.randomUUID();
		stubApprovalFlow(customerId, applicationId, 500, CardType.PLATINUM, new BigDecimal("40000.00"), "0000123456789012", "0042");

		ApplicationResponseDTO response = service.submitApplication(request);

		verify(emailVerificationService).verifyEmail("Demo@Example.com");

		assertEquals(applicationId, response.getApplicationId());
		assertEquals(customerId, response.getCustomerId());
		assertEquals(500, response.getCreditScore());
		assertEquals(ApplicationStatus.APPROVED, response.getStatus());
		assertEquals(CardType.PLATINUM, response.getCardType());
		assertEquals("************9012", response.getMaskedCardNumber());
		assertEquals("0000123456789012", response.getTemporaryCardNumber());
		assertEquals("0042", response.getTemporaryPin());
	}

	@Test
	void submitApplication_shouldHideTempCredentialsWhenExposeFlagIsFalse() {
		ApplicationService service = new ApplicationService(
				customerRepository,
				applicationRepository,
				creditCardRepository,
				creditScoreService,
				cardApprovalService,
				cardNumberGenerator,
				emailVerificationService,
				true,
				false
		);

		stubApprovalFlow(UUID.randomUUID(), UUID.randomUUID(), 500, CardType.PLATINUM, new BigDecimal("40000.00"), "0000123456789012", "0042");

		ApplicationResponseDTO response = service.submitApplication(request);

		assertEquals("************9012", response.getMaskedCardNumber());
		assertNull(response.getTemporaryCardNumber());
		assertNull(response.getTemporaryPin());
	}

	@Test
	void submitApplication_shouldRejectDuplicateWhenPolicyEnabled() {
		ApplicationService service = new ApplicationService(
				customerRepository,
				applicationRepository,
				creditCardRepository,
				creditScoreService,
				cardApprovalService,
				cardNumberGenerator,
				emailVerificationService,
				true,
				true
		);

		UUID customerId = UUID.randomUUID();
		Customer existing = Customer.builder()
				.customerId(customerId)
				.documentType(DocumentType.PASSPORT)
				.documentNumber("TEST12345")
				.build();

		when(customerRepository.findByDocumentTypeAndDocumentNumber(DocumentType.PASSPORT, "TEST12345"))
				.thenReturn(Optional.of(existing));
		when(applicationRepository.existsByCustomerCustomerIdAndStatusIn(eq(customerId), anyCollection()))
				.thenReturn(true);

		assertThrows(DuplicateApplicationException.class, () -> service.submitApplication(request));
		verify(customerRepository, never()).save(any(Customer.class));
		verify(applicationRepository, never()).save(any(CreditCardApplication.class));
	}

	@Test
	void getApplicationById_shouldMaskCardAndNeverExposeTempCredentials() {
		ApplicationService service = new ApplicationService(
				customerRepository,
				applicationRepository,
				creditCardRepository,
				creditScoreService,
				cardApprovalService,
				cardNumberGenerator,
				emailVerificationService,
				true,
				true
		);

		UUID customerId = UUID.randomUUID();
		UUID applicationId = UUID.randomUUID();
		Customer customer = Customer.builder().customerId(customerId).fullName("Demo User").build();
		CreditCardApplication application = CreditCardApplication.builder()
				.applicationId(applicationId)
				.customer(customer)
				.creditScore(300)
				.status(ApplicationStatus.APPROVED)
				.approvedCardType(CardType.GOLD)
				.approvedCreditLimit(new BigDecimal("20000.00"))
				.remarks("Approved")
				.createdAt(Instant.now())
				.updatedAt(Instant.now())
				.build();
		CreditCard card = CreditCard.builder()
				.cardNumber("1111222233334444")
				.firstTimeLogin(true)
				.build();

		when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
		when(creditCardRepository.findByApplicationApplicationId(applicationId)).thenReturn(Optional.of(card));
		when(cardNumberGenerator.maskCardNumber("1111222233334444")).thenReturn("************4444");

		ApplicationResponseDTO response = service.getApplicationById(applicationId);

		assertEquals("************4444", response.getMaskedCardNumber());
		assertNull(response.getTemporaryCardNumber());
		assertNull(response.getTemporaryPin());
	}

	@Test
	void getApplicationById_shouldThrowWhenNotFound() {
		ApplicationService service = new ApplicationService(
				customerRepository,
				applicationRepository,
				creditCardRepository,
				creditScoreService,
				cardApprovalService,
				cardNumberGenerator,
				emailVerificationService,
				true,
				false
		);

		UUID missingId = UUID.randomUUID();
		when(applicationRepository.findById(missingId)).thenReturn(Optional.empty());

		assertThrows(ApplicationNotFoundException.class, () -> service.getApplicationById(missingId));
	}

	private void stubApprovalFlow(
			UUID customerId,
			UUID applicationId,
			int score,
			CardType cardType,
			BigDecimal limit,
			String cardNumber,
			String tempPin
	) {
		when(customerRepository.findByDocumentTypeAndDocumentNumber(DocumentType.PASSPORT, "TEST12345"))
				.thenReturn(Optional.empty());
		when(customerRepository.save(any(Customer.class))).thenAnswer(invocation -> {
			Customer c = invocation.getArgument(0);
			c.setCustomerId(customerId);
			return c;
		});
		when(applicationRepository.save(any(CreditCardApplication.class))).thenAnswer(invocation -> {
			CreditCardApplication a = invocation.getArgument(0);
			a.setApplicationId(applicationId);
			return a;
		});
		when(creditScoreService.getOrCalculateCreditScore(any(Customer.class)))
				.thenReturn(CreditScore.builder().score(score).build());

		CreditCardApplication approvedApp = CreditCardApplication.builder()
				.applicationId(applicationId)
				.creditScore(score)
				.status(ApplicationStatus.APPROVED)
				.approvedCardType(cardType)
				.approvedCreditLimit(limit)
				.createdAt(Instant.now())
				.updatedAt(Instant.now())
				.build();
		CreditCard card = CreditCard.builder()
				.cardNumber(cardNumber)
				.firstTimeLogin(true)
				.build();
		when(cardApprovalService.processApproval(any(CreditCardApplication.class), eq(score)))
				.thenReturn(new CardApprovalService.ApprovalResult(approvedApp, card, tempPin, "Approved"));
		when(cardNumberGenerator.maskCardNumber(cardNumber)).thenReturn("************" + cardNumber.substring(12));
	}
}

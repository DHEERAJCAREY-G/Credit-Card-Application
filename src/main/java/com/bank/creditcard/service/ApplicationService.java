package com.bank.creditcard.service;

import com.bank.creditcard.dto.ApplicationRequestDTO;
import com.bank.creditcard.dto.ApplicationResponseDTO;
import com.bank.creditcard.entity.CreditCard;
import com.bank.creditcard.entity.CreditCardApplication;
import com.bank.creditcard.entity.CreditScore;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.exception.ApplicationNotFoundException;
import com.bank.creditcard.exception.DuplicateApplicationException;
import com.bank.creditcard.repository.ApplicationRepository;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.repository.CustomerRepository;
import com.bank.creditcard.util.CardNumberGenerator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Orchestrates credit card application submission, customer lookup/updates,
 * duplicate-application enforcement, credit score evaluation, and card approval.
 */
@Service
public class ApplicationService {

	private static final Set<ApplicationStatus> BLOCKED_DUPLICATE_STATUSES = EnumSet.of(
			ApplicationStatus.PENDING,
			ApplicationStatus.APPROVED,
			ApplicationStatus.DOCUMENTS_REQUIRED
	);

	private final CustomerRepository customerRepository;
	private final ApplicationRepository applicationRepository;
	private final CreditCardRepository creditCardRepository;
	private final CreditScoreService creditScoreService;
	private final CardApprovalService cardApprovalService;
	private final CardNumberGenerator cardNumberGenerator;
	private final EmailVerificationService emailVerificationService;
	private final boolean duplicateCheckEnabled;
	private final boolean exposeTemporaryCredentials;

	public ApplicationService(
			CustomerRepository customerRepository,
			ApplicationRepository applicationRepository,
			CreditCardRepository creditCardRepository,
			CreditScoreService creditScoreService,
			CardApprovalService cardApprovalService,
			CardNumberGenerator cardNumberGenerator,
			EmailVerificationService emailVerificationService,
			@Value("${app.application.duplicate-check-enabled:true}") boolean duplicateCheckEnabled,
			@Value("${app.security.expose-temporary-credentials:false}") boolean exposeTemporaryCredentials
	) {
		this.customerRepository = customerRepository;
		this.applicationRepository = applicationRepository;
		this.creditCardRepository = creditCardRepository;
		this.creditScoreService = creditScoreService;
		this.cardApprovalService = cardApprovalService;
		this.cardNumberGenerator = cardNumberGenerator;
		this.emailVerificationService = emailVerificationService;
		this.duplicateCheckEnabled = duplicateCheckEnabled;
		this.exposeTemporaryCredentials = exposeTemporaryCredentials;
	}

	/**
	 * Submits a new credit card application inside a single transaction so any
	 * scoring or approval failure rolls back all database changes cleanly.
	 */
	@Transactional
	public ApplicationResponseDTO submitApplication(ApplicationRequestDTO request) {
		// Verify email deliverability before creating or updating any database records.
		emailVerificationService.verifyEmail(request.getEmail());

		String normalizedDocumentNumber = normalizeDocumentNumber(request.getDocumentNumber());
		Optional<Customer> existingCustomerOpt = customerRepository
				.findByDocumentTypeAndDocumentNumber(request.getDocumentType(), normalizedDocumentNumber);

		Customer customer;
		if (existingCustomerOpt.isPresent()) {
			customer = existingCustomerOpt.get();
			enforceDuplicatePolicy(customer.getCustomerId());
			updateCustomerDetails(customer, request, normalizedDocumentNumber);
		} else {
			customer = buildNewCustomer(request, normalizedDocumentNumber);
		}

		Customer savedCustomer = customerRepository.save(customer);

		CreditCardApplication application = CreditCardApplication.builder()
				.customer(savedCustomer)
				.ownerEmail(resolveAuthenticatedEmail())
				.status(ApplicationStatus.PENDING)
				.build();
		CreditCardApplication savedApplication = applicationRepository.save(application);

		CreditScore creditScore = creditScoreService.getOrCalculateCreditScore(savedCustomer);
		CardApprovalService.ApprovalResult approvalResult =
				cardApprovalService.processApproval(savedApplication, creditScore.getScore());

		return buildSubmitResponse(approvalResult, savedCustomer);
	}

	/**
	 * Lists all credit card applications belonging to the authenticated account email.
	 * Never returns full card numbers or temporary PINs.
	 */
	@Transactional(readOnly = true)
	public List<ApplicationResponseDTO> getApplicationsForAccount(String email) {
		if (email == null || email.isBlank()) {
			return List.of();
		}
		String normalizedEmail = email.strip().toLowerCase(Locale.ROOT);
		return applicationRepository.findByAccountEmailOrderByCreatedAtDesc(normalizedEmail)
				.stream()
				.map(this::toSummaryResponse)
				.toList();
	}

	/**
	 * Retrieves application details and decision status by application ID.
	 * Never returns full card numbers or temporary PINs on subsequent GET requests.
	 */
	@Transactional(readOnly = true)
	public ApplicationResponseDTO getApplicationById(UUID applicationId) {
		CreditCardApplication application = applicationRepository.findById(applicationId)
				.orElseThrow(() -> new ApplicationNotFoundException(
						"Application not found for ID: " + applicationId
				));

		return toSummaryResponse(application);
	}

	private ApplicationResponseDTO toSummaryResponse(CreditCardApplication application) {
		Customer customer = application.getCustomer();
		Optional<CreditCard> issuedCardOpt =
				creditCardRepository.findByApplicationApplicationId(application.getApplicationId());

		ApplicationResponseDTO.ApplicationResponseDTOBuilder builder = ApplicationResponseDTO.builder()
				.applicationId(application.getApplicationId())
				.customerId(customer.getCustomerId())
				.fullName(customer.getFullName())
				.email(customer.getEmail())
				.phoneNumber(customer.getPhoneNumber())
				.dateOfBirth(customer.getDateOfBirth())
				.address(customer.getAddress())
				.employmentType(customer.getEmploymentType())
				.employerName(customer.getEmployerName())
				.annualSalary(customer.getAnnualSalary())
				.existingCardCount(customer.getExistingCardCount())
				.documentType(customer.getDocumentType())
				.maskedDocumentNumber(maskDocumentNumber(customer.getDocumentNumber()))
				.creditScore(application.getCreditScore())
				.status(application.getStatus())
				.cardType(application.getApprovedCardType())
				.creditLimit(application.getApprovedCreditLimit())
				.message(application.getRemarks())
				.createdAt(application.getCreatedAt())
				.updatedAt(application.getUpdatedAt());

		issuedCardOpt.ifPresent(card -> builder
				.maskedCardNumber(cardNumberGenerator.maskCardNumber(card.getCardNumber()))
				.firstTimeLogin(card.isFirstTimeLogin()));

		return builder.build();
	}

	private String resolveAuthenticatedEmail() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null
				|| !authentication.isAuthenticated()
				|| authentication instanceof AnonymousAuthenticationToken) {
			return null;
		}
		return authentication.getName().strip().toLowerCase(Locale.ROOT);
	}

	private void enforceDuplicatePolicy(UUID customerId) {
		if (!duplicateCheckEnabled) {
			return;
		}
		boolean hasActiveOrExistingApplication =
				applicationRepository.existsByCustomerCustomerIdAndStatusIn(customerId, BLOCKED_DUPLICATE_STATUSES);
		if (hasActiveOrExistingApplication) {
			throw new DuplicateApplicationException(
					"An application already exists for this customer."
			);
		}
	}

	private void updateCustomerDetails(
			Customer customer,
			ApplicationRequestDTO request,
			String normalizedDocumentNumber
	) {
		customer.setFullName(request.getFullName().trim());
		customer.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
		customer.setPhoneNumber(request.getPhoneNumber().trim());
		customer.setDateOfBirth(request.getDateOfBirth());
		customer.setAddress(request.getAddress().trim());
		customer.setEmploymentType(request.getEmploymentType().trim());
		customer.setEmployerName(trimToNull(request.getEmployerName()));
		customer.setAnnualSalary(request.getAnnualSalary());
		customer.setExistingCardCount(request.getExistingCardCount());
		customer.setDocumentType(request.getDocumentType());
		customer.setDocumentNumber(normalizedDocumentNumber);
	}

	private Customer buildNewCustomer(ApplicationRequestDTO request, String normalizedDocumentNumber) {
		return Customer.builder()
				.fullName(request.getFullName().trim())
				.email(request.getEmail().trim().toLowerCase(Locale.ROOT))
				.phoneNumber(request.getPhoneNumber().trim())
				.dateOfBirth(request.getDateOfBirth())
				.address(request.getAddress().trim())
				.employmentType(request.getEmploymentType().trim())
				.employerName(trimToNull(request.getEmployerName()))
				.annualSalary(request.getAnnualSalary())
				.existingCardCount(request.getExistingCardCount())
				.documentType(request.getDocumentType())
				.documentNumber(normalizedDocumentNumber)
				.build();
	}

	private ApplicationResponseDTO buildSubmitResponse(
			CardApprovalService.ApprovalResult result,
			Customer customer
	) {
		CreditCardApplication application = result.application();
		CreditCard card = result.issuedCard();

		ApplicationResponseDTO.ApplicationResponseDTOBuilder builder = ApplicationResponseDTO.builder()
				.applicationId(application.getApplicationId())
				.customerId(customer.getCustomerId())
				.fullName(customer.getFullName())
				.email(customer.getEmail())
				.phoneNumber(customer.getPhoneNumber())
				.dateOfBirth(customer.getDateOfBirth())
				.address(customer.getAddress())
				.employmentType(customer.getEmploymentType())
				.employerName(customer.getEmployerName())
				.annualSalary(customer.getAnnualSalary())
				.existingCardCount(customer.getExistingCardCount())
				.documentType(customer.getDocumentType())
				.maskedDocumentNumber(maskDocumentNumber(customer.getDocumentNumber()))
				.creditScore(application.getCreditScore())
				.status(application.getStatus())
				.cardType(application.getApprovedCardType())
				.creditLimit(application.getApprovedCreditLimit())
				.message(result.message())
				.createdAt(application.getCreatedAt())
				.updatedAt(application.getUpdatedAt());

		if (card != null) {
			builder.maskedCardNumber(cardNumberGenerator.maskCardNumber(card.getCardNumber()))
					.firstTimeLogin(card.isFirstTimeLogin());

			// Return temporary credentials strictly once and only when explicitly enabled (dev profile).
			if (exposeTemporaryCredentials) {
				builder.temporaryCardNumber(card.getCardNumber())
						.temporaryPin(result.temporaryPin());
			}
		}

		return builder.build();
	}

	private String normalizeDocumentNumber(String documentNumber) {
		return documentNumber.trim().toUpperCase(Locale.ROOT);
	}

	private String maskDocumentNumber(String documentNumber) {
		if (documentNumber == null || documentNumber.isBlank()) {
			return null;
		}
		if (documentNumber.length() <= 4) {
			return "****";
		}
		return "*".repeat(documentNumber.length() - 4) + documentNumber.substring(documentNumber.length() - 4);
	}

	private String trimToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}

package com.bank.creditcard.service;

import com.bank.creditcard.dto.CreditScoreResponseDTO;
import com.bank.creditcard.entity.CreditScore;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.exception.CustomerNotFoundException;
import com.bank.creditcard.repository.CreditScoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

/**
 * Calculates, persists, and retrieves customer credit scores according to the
 * exact priority rules defined for the Credit Card Application system.
 */
@Service
@RequiredArgsConstructor
public class CreditScoreService {

	private static final BigDecimal FIFTY_THOUSAND = new BigDecimal("50000");
	private static final BigDecimal TWO_HUNDRED_THOUSAND = new BigDecimal("200000");

	private static final int SCORE_TWO_OR_MORE_CARDS = 300;
	private static final int SCORE_HIGH_SALARY = 500;
	private static final int SCORE_MID_SALARY = 150;
	private static final int SCORE_LOW_SALARY = 50;

	private final CreditScoreRepository creditScoreRepository;

	/**
	 * Priority 1: Returns the existing stored credit score if present.
	 * Otherwise calculates a new score using Priorities 2–5, persists it, and returns it.
	 */
	@Transactional
	public CreditScore getOrCalculateCreditScore(Customer customer) {
		if (customer == null) {
			throw new IllegalArgumentException("Customer must not be null");
		}

		// Priority 1: Existing stored credit score always takes highest priority.
		if (customer.getCustomerId() != null) {
			Optional<CreditScore> existingScore =
					creditScoreRepository.findByCustomerCustomerId(customer.getCustomerId());
			if (existingScore.isPresent()) {
				return existingScore.get();
			}
		}

		int calculatedScore = calculateScore(customer.getAnnualSalary(), customer.getExistingCardCount());

		CreditScore creditScore = CreditScore.builder()
				.customer(customer)
				.score(calculatedScore)
				.build();

		return creditScoreRepository.save(creditScore);
	}

	/**
	 * Pure, independently unit-testable credit score calculation implementing Priorities 2–5.
	 *
	 * <p>Uses {@link BigDecimal#compareTo(BigDecimal)} so scale differences
	 * (e.g., {@code 50000} vs {@code 50000.00}) are evaluated accurately.
	 */
	public int calculateScore(BigDecimal annualSalary, Integer existingCardCount) {
		validateScoreInputs(annualSalary, existingCardCount);

		// Priority 2: Two or more existing credit cards take precedence over salary.
		if (existingCardCount >= 2) {
			return SCORE_TWO_OR_MORE_CARDS;
		}

		// Priority 3: Annual salary strictly greater than 200000 USD.
		if (annualSalary.compareTo(TWO_HUNDRED_THOUSAND) > 0) {
			return SCORE_HIGH_SALARY;
		}

		// Priority 4: Annual salary between 50000 and 200000 USD (both inclusive).
		if (annualSalary.compareTo(FIFTY_THOUSAND) >= 0) {
			return SCORE_MID_SALARY;
		}

		// Priority 5: Annual salary below 50000 USD.
		return SCORE_LOW_SALARY;
	}

	/**
	 * Retrieves the stored credit score DTO for {@code GET /api/credit-scores/{customerId}}.
	 */
	@Transactional(readOnly = true)
	public CreditScoreResponseDTO getCreditScoreByCustomerId(UUID customerId) {
		CreditScore creditScore = creditScoreRepository.findByCustomerCustomerId(customerId)
				.orElseThrow(() -> new CustomerNotFoundException(
						"Credit score not found for customer ID: " + customerId
				));

		return CreditScoreResponseDTO.builder()
				.customerId(customerId)
				.creditScore(creditScore.getScore())
				.createdAt(creditScore.getCreatedAt())
				.updatedAt(creditScore.getUpdatedAt())
				.build();
	}

	/**
	 * Validates salary and existing card count separately so invalid negative or
	 * null inputs fail with clear messages before applying any scoring rule.
	 */
	private void validateScoreInputs(BigDecimal annualSalary, Integer existingCardCount) {
		if (annualSalary == null || annualSalary.compareTo(BigDecimal.ZERO) < 0) {
			throw new IllegalArgumentException("Annual salary must be non-negative");
		}
		if (existingCardCount == null || existingCardCount < 0) {
			throw new IllegalArgumentException("Existing card count must be non-negative");
		}
	}
}

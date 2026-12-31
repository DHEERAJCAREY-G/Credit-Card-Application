package com.bank.creditcard.repository;

import com.bank.creditcard.entity.CreditScore;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

/**
 * Data access repository for {@link CreditScore} entities.
 */
public interface CreditScoreRepository extends JpaRepository<CreditScore, UUID> {

	/**
	 * Looks up the stored authoritative credit score for a customer.
	 */
	Optional<CreditScore> findByCustomerCustomerId(UUID customerId);
}

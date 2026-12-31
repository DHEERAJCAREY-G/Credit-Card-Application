package com.bank.creditcard.repository;

import com.bank.creditcard.entity.CreditCardApplication;
import com.bank.creditcard.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * Data access repository for {@link CreditCardApplication} entities.
 */
public interface ApplicationRepository extends JpaRepository<CreditCardApplication, UUID> {

	/**
	 * Checks whether a customer already has an application in any of the given statuses.
	 * Used by the configurable duplicate-application policy.
	 */
	boolean existsByCustomerCustomerIdAndStatusIn(UUID customerId, Collection<ApplicationStatus> statuses);

	/**
	 * Returns all applications submitted by a customer, newest first.
	 */
	List<CreditCardApplication> findByCustomerCustomerIdOrderByCreatedAtDesc(UUID customerId);
}

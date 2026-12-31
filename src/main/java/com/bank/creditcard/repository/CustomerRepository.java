package com.bank.creditcard.repository;

import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.enums.DocumentType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

/**
 * Data access repository for {@link Customer} entities.
 */
public interface CustomerRepository extends JpaRepository<Customer, UUID> {

	/**
	 * Finds a customer using the unique identity document type and number pair.
	 */
	Optional<Customer> findByDocumentTypeAndDocumentNumber(DocumentType documentType, String documentNumber);
}

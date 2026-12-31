package com.bank.creditcard.repository;

import com.bank.creditcard.entity.CreditCard;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Data access repository for {@link CreditCard} entities.
 */
public interface CreditCardRepository extends JpaRepository<CreditCard, UUID> {

	/**
	 * Checks if a generated 16-digit card number is already assigned.
	 */
	boolean existsByCardNumber(String cardNumber);

	/**
	 * Finds a credit card by its 16-digit card number.
	 */
	Optional<CreditCard> findByCardNumber(String cardNumber);

	/**
	 * Finds the credit card issued for a given application, if any.
	 */
	Optional<CreditCard> findByApplicationApplicationId(UUID applicationId);

	/**
	 * Finds a credit card with a pessimistic write lock and fetches its owning
	 * customer in the same query. Used during first-time PIN change to prevent
	 * concurrent updates and avoid lazy-loading overhead when verifying the
	 * identity document number.
	 */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select c from CreditCard c join fetch c.customer where c.cardNumber = :cardNumber")
	Optional<CreditCard> findByCardNumberForUpdate(@Param("cardNumber") String cardNumber);

	/**
	 * Returns all credit cards belonging to the authenticated account email, newest first.
	 */
	@Query("""
			select c from CreditCard c
			join fetch c.customer cust
			join fetch c.application app
			where lower(app.ownerEmail) = lower(:email)
			   or lower(cust.email) = lower(:email)
			order by c.createdAt desc
			""")
	List<CreditCard> findByAccountEmailOrderByCreatedAtDesc(@Param("email") String email);
}

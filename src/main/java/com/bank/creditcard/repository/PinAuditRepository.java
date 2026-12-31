package com.bank.creditcard.repository;

import com.bank.creditcard.entity.PinAudit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

/**
 * Data access repository for {@link PinAudit} audit trail records.
 */
public interface PinAuditRepository extends JpaRepository<PinAudit, UUID> {

	/**
	 * Returns audit events for a card ordered from most recent to oldest.
	 */
	List<PinAudit> findByCardIdOrderByTimestampDesc(UUID cardId);
}

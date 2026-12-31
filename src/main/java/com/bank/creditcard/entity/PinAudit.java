package com.bank.creditcard.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/**
 * Audit trail entry for PIN-related operations on a credit card.
 *
 * <p>Plaintext PINs and hashes are intentionally excluded from this table.
 */
@Entity
@Table(name = "pin_audit")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PinAudit {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	@Column(name = "audit_id", nullable = false, updatable = false)
	private UUID auditId;

	@Column(name = "card_id", nullable = false)
	private UUID cardId;

	@Column(name = "action", nullable = false, length = 50)
	private String action;

	@Column(name = "timestamp", nullable = false, updatable = false)
	private Instant timestamp;

	@Column(name = "status", nullable = false, length = 30)
	private String status;

	@PrePersist
	protected void onCreate() {
		if (this.timestamp == null) {
			this.timestamp = Instant.now();
		}
	}
}

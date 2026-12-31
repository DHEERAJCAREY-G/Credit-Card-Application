package com.bank.creditcard.entity;

import com.bank.creditcard.enums.CardType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Represents an approved credit card issued for an application.
 *
 * <p>Only the BCrypt hash of the PIN is stored; plaintext PINs are never persisted.
 * {@code @Version} supports optimistic locking alongside transactional checks to
 * prevent concurrent first-time PIN changes.
 */
@Entity
@Table(name = "credit_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditCard {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	@Column(name = "card_id", nullable = false, updatable = false)
	private UUID cardId;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "customer_id", nullable = false)
	private Customer customer;

	@OneToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "application_id", nullable = false, unique = true)
	private CreditCardApplication application;

	@Column(name = "card_number", nullable = false, unique = true, length = 16)
	private String cardNumber;

	@Enumerated(EnumType.STRING)
	@Column(name = "card_type", nullable = false, length = 30)
	private CardType cardType;

	@Column(name = "credit_limit", nullable = false, precision = 15, scale = 2)
	private BigDecimal creditLimit;

	@Column(name = "pin_hash", nullable = false, length = 100)
	private String pinHash;

	@Column(name = "first_time_login", nullable = false)
	private boolean firstTimeLogin;

	@Column(name = "failed_pin_attempts", nullable = false)
	private int failedPinAttempts;

	@Version
	@Column(name = "version", nullable = false)
	private Long version;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	@PrePersist
	protected void onCreate() {
		Instant now = Instant.now();
		this.createdAt = now;
		this.updatedAt = now;
	}

	@PreUpdate
	protected void onUpdate() {
		this.updatedAt = Instant.now();
	}
}

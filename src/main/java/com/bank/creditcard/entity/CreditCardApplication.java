package com.bank.creditcard.entity;

import com.bank.creditcard.enums.ApplicationStatus;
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
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Represents a credit card application submitted by a customer and records its
 * credit score snapshot and approval decision.
 */
@Entity
@Table(name = "credit_card_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditCardApplication {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	@Column(name = "application_id", nullable = false, updatable = false)
	private UUID applicationId;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "customer_id", nullable = false)
	private Customer customer;

	@Column(name = "owner_email", length = 254)
	private String ownerEmail;

	@Column(name = "credit_score")
	private Integer creditScore;

	@Enumerated(EnumType.STRING)
	@Column(name = "status", nullable = false, length = 30)
	private ApplicationStatus status;

	@Enumerated(EnumType.STRING)
	@Column(name = "approved_card_type", length = 30)
	private CardType approvedCardType;

	@Column(name = "approved_credit_limit", precision = 15, scale = 2)
	private BigDecimal approvedCreditLimit;

	@Column(name = "remarks", length = 500)
	private String remarks;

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

package com.bank.creditcard.entity;

import com.bank.creditcard.enums.DocumentType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Represents a customer applying for a credit card.
 *
 * <p>Customers are uniquely identified across applications by the combination of
 * {@code documentType} and {@code documentNumber}.
 */
@Entity
@Table(
		name = "customers",
		uniqueConstraints = {
				@UniqueConstraint(
						name = "uk_customers_document",
						columnNames = {"document_type", "document_number"}
				)
		}
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	@Column(name = "customer_id", nullable = false, updatable = false)
	private UUID customerId;

	@Column(name = "full_name", nullable = false, length = 150)
	private String fullName;

	@Column(name = "email", nullable = false, length = 150)
	private String email;

	@Column(name = "phone_number", nullable = false, length = 20)
	private String phoneNumber;

	@Column(name = "date_of_birth", nullable = false)
	private LocalDate dateOfBirth;

	@Column(name = "address", nullable = false, length = 500)
	private String address;

	@Column(name = "employment_type", nullable = false, length = 50)
	private String employmentType;

	@Column(name = "employer_name", length = 150)
	private String employerName;

	@Column(name = "annual_salary", nullable = false, precision = 15, scale = 2)
	private BigDecimal annualSalary;

	@Column(name = "existing_card_count", nullable = false)
	private Integer existingCardCount;

	@Enumerated(EnumType.STRING)
	@Column(name = "document_type", nullable = false, length = 30)
	private DocumentType documentType;

	@Column(name = "document_number", nullable = false, length = 50)
	private String documentNumber;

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

package com.bank.creditcard.dto;

import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.bank.creditcard.enums.DocumentType;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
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
 * Response payload representing a submitted credit card application and its decision.
 *
 * <p>{@code temporaryCardNumber} and {@code temporaryPin} are omitted unless populated
 * during a one-time approval response in the local development profile.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(description = "Credit card application decision response")
public class ApplicationResponseDTO {

	private UUID applicationId;
	private UUID customerId;
	@Schema(example = "Demo User")
	private String fullName;
	private String email;
	private String phoneNumber;
	private LocalDate dateOfBirth;
	private String address;
	private String employmentType;
	private String employerName;
	private BigDecimal annualSalary;
	private Integer existingCardCount;
	private DocumentType documentType;
	private String maskedDocumentNumber;
	@Schema(example = "500")
	private Integer creditScore;
	@Schema(example = "APPROVED")
	private ApplicationStatus status;
	@Schema(example = "PLATINUM")
	private CardType cardType;
	@Schema(example = "40000.00")
	private BigDecimal creditLimit;
	@Schema(example = "Application approved for PLATINUM card with a credit limit of 40000.00 USD.")
	private String message;
	@Schema(example = "************9012")
	private String maskedCardNumber;
	@Schema(description = "One-time card number returned only in dev profile on initial approval", example = "0000123456789012")
	private String temporaryCardNumber;
	@Schema(description = "One-time temporary PIN returned only in dev profile on initial approval", example = "0042")
	private String temporaryPin;
	@Schema(example = "true")
	private Boolean firstTimeLogin;
	private Instant createdAt;
	private Instant updatedAt;
}

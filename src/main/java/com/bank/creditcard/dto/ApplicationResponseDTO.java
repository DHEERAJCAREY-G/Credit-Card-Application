package com.bank.creditcard.dto;

import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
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
public class ApplicationResponseDTO {

	private UUID applicationId;
	private UUID customerId;
	private String fullName;
	private Integer creditScore;
	private ApplicationStatus status;
	private CardType cardType;
	private BigDecimal creditLimit;
	private String message;
	private String maskedCardNumber;
	private String temporaryCardNumber;
	private String temporaryPin;
	private Boolean firstTimeLogin;
	private Instant createdAt;
	private Instant updatedAt;
}

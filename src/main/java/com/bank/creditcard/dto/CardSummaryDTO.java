package com.bank.creditcard.dto;

import com.bank.creditcard.enums.CardType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Masked credit card summary DTO returned when listing cards for an authenticated customer.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Masked credit card summary")
public class CardSummaryDTO {

	private UUID cardId;
	private UUID applicationId;
	private UUID customerId;
	private String cardholderName;
	private CardType cardType;
	private String maskedCardNumber;
	private BigDecimal creditLimit;
	private boolean firstTimeLogin;
	private Instant createdAt;
	private Instant updatedAt;
}

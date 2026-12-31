package com.bank.creditcard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/**
 * Response payload returning a customer's stored credit score.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Stored credit score response")
public class CreditScoreResponseDTO {

	private UUID customerId;
	@Schema(example = "500")
	private Integer creditScore;
	private Instant createdAt;
	private Instant updatedAt;
}

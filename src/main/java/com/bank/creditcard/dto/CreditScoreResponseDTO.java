package com.bank.creditcard.dto;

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
public class CreditScoreResponseDTO {

	private UUID customerId;
	private Integer creditScore;
	private Instant createdAt;
	private Instant updatedAt;
}

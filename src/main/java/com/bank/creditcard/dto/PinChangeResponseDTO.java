package com.bank.creditcard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Response payload returned after a successful first-time PIN change.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PinChangeResponseDTO {

	private String maskedCardNumber;
	private String status;
	private String message;
	private boolean firstTimeLogin;
	private Instant updatedAt;
}

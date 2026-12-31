package com.bank.creditcard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "First-time PIN change success response")
public class PinChangeResponseDTO {

	@Schema(example = "************9012")
	private String maskedCardNumber;
	@Schema(example = "SUCCESS")
	private String status;
	@Schema(example = "PIN changed successfully. First-time setup is complete.")
	private String message;
	@Schema(example = "false")
	private boolean firstTimeLogin;
	private Instant updatedAt;
}

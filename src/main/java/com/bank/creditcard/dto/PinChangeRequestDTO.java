package com.bank.creditcard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Request payload for performing the mandatory first-time PIN change.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "First-time PIN change request payload")
public class PinChangeRequestDTO {

	@Schema(example = "0000123456789012")
	@NotBlank(message = "Card number is required")
	@Pattern(regexp = "^[0-9]{16}$", message = "Card number must be exactly 16 digits")
	private String cardNumber;

	@Schema(example = "1234")
	@NotBlank(message = "Temporary PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "Temporary PIN must be exactly 4 digits")
	private String temporaryPin;

	@Schema(example = "TEST12345")
	@NotBlank(message = "Document number is required")
	@Size(min = 4, max = 50, message = "Document number must be between 4 and 50 characters")
	@Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Document number may contain only letters, digits, and hyphens")
	private String documentNumber;

	@Schema(example = "5678")
	@NotBlank(message = "New PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "New PIN must be exactly 4 digits")
	private String newPin;

	@Schema(example = "5678")
	@NotBlank(message = "Confirm PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "Confirm PIN must be exactly 4 digits")
	private String confirmPin;
}

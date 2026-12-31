package com.bank.creditcard.dto;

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
public class PinChangeRequestDTO {

	@NotBlank(message = "Card number is required")
	@Pattern(regexp = "^[0-9]{16}$", message = "Card number must be exactly 16 digits")
	private String cardNumber;

	@NotBlank(message = "Temporary PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "Temporary PIN must be exactly 4 digits")
	private String temporaryPin;

	@NotBlank(message = "Document number is required")
	@Size(min = 4, max = 50, message = "Document number must be between 4 and 50 characters")
	@Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Document number may contain only letters, digits, and hyphens")
	private String documentNumber;

	@NotBlank(message = "New PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "New PIN must be exactly 4 digits")
	private String newPin;

	@NotBlank(message = "Confirm PIN is required")
	@Pattern(regexp = "^[0-9]{4}$", message = "Confirm PIN must be exactly 4 digits")
	private String confirmPin;
}

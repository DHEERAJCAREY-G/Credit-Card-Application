package com.bank.creditcard.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Subset of the Abstract API Email Validation response JSON mapped for
 * deliverability and disposable-email verification.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record AbstractEmailValidationResponse(
		String email,
		String autocorrect,
		String deliverability,
		@JsonProperty("is_valid_format") ValidationFlag isValidFormat,
		@JsonProperty("is_disposable_email") ValidationFlag isDisposableEmail,
		@JsonProperty("is_mx_found") ValidationFlag isMxFound,
		@JsonProperty("is_smtp_valid") ValidationFlag isSmtpValid
) {

	@JsonIgnoreProperties(ignoreUnknown = true)
	public record ValidationFlag(Boolean value, String text) {
	}
}

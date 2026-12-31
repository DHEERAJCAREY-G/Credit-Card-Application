package com.bank.creditcard.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Map;

/**
 * Standardized error response payload returned by {@code GlobalExceptionHandler}.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponseDTO {

	private Instant timestamp;
	private int status;
	private String error;
	private String message;
	private String path;
	private Map<String, String> fieldErrors;
}

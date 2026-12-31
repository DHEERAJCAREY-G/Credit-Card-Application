package com.bank.creditcard.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "Standardized error response")
public class ErrorResponseDTO {

	private Instant timestamp;
	@Schema(example = "400")
	private int status;
	@Schema(example = "Bad Request")
	private String error;
	@Schema(example = "Validation failed")
	private String message;
	@Schema(example = "/api/applications")
	private String path;
	private Map<String, String> fieldErrors;
}

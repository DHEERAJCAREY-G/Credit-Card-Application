package com.bank.creditcard.controller;

import com.bank.creditcard.dto.CreditScoreResponseDTO;
import com.bank.creditcard.dto.ErrorResponseDTO;
import com.bank.creditcard.service.CreditScoreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for retrieving a customer's stored credit score.
 */
@RestController
@RequestMapping("/api/credit-scores")
@RequiredArgsConstructor
@Tag(name = "Credit Scores", description = "Retrieve stored customer credit scores")
public class CreditScoreController {

	private final CreditScoreService creditScoreService;

	@GetMapping("/{customerId}")
	@Operation(summary = "Get stored credit score", description = "Returns the authoritative credit score stored for a customer ID.")
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Credit score found",
					content = @Content(schema = @Schema(implementation = CreditScoreResponseDTO.class))),
			@ApiResponse(responseCode = "400", description = "Invalid UUID format",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "404", description = "Credit score not found for customer",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<CreditScoreResponseDTO> getCreditScore(
			@PathVariable UUID customerId
	) {
		CreditScoreResponseDTO response = creditScoreService.getCreditScoreByCustomerId(customerId);
		return ResponseEntity.ok(response);
	}
}

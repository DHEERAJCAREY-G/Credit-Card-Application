package com.bank.creditcard.controller;

import com.bank.creditcard.dto.ErrorResponseDTO;
import com.bank.creditcard.dto.PinChangeRequestDTO;
import com.bank.creditcard.dto.PinChangeResponseDTO;
import com.bank.creditcard.service.PinService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for credit card activation and first-time PIN management.
 */
@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
@Tag(name = "Cards", description = "First-time credit card PIN change")
public class CardController {

	private final PinService pinService;

	@PutMapping("/change-pin")
	@Operation(
			summary = "Perform first-time PIN change",
			description = "Verifies temporary PIN and identity document, replaces the BCrypt PIN hash, marks firstTimeLogin false, and records an audit entry."
	)
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "PIN changed successfully",
					content = @Content(schema = @Schema(implementation = PinChangeResponseDTO.class))),
			@ApiResponse(responseCode = "400", description = "Invalid card format, PIN, or identity document",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "404", description = "Card not found",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "409", description = "First-time PIN change already completed",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "429", description = "Too many failed verification attempts",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<PinChangeResponseDTO> changePin(
			@Valid @RequestBody PinChangeRequestDTO request
	) {
		PinChangeResponseDTO response = pinService.changeInitialPin(request);
		return ResponseEntity.ok(response);
	}
}

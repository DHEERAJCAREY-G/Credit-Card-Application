package com.bank.creditcard.controller;

import com.bank.creditcard.dto.ApplicationRequestDTO;
import com.bank.creditcard.dto.ApplicationResponseDTO;
import com.bank.creditcard.dto.ErrorResponseDTO;
import com.bank.creditcard.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for submitting credit card applications and retrieving their status.
 */
@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Submit credit card applications and check approval status")
public class ApplicationController {

	private final ApplicationService applicationService;

	@PostMapping
	@Operation(
			summary = "Submit a credit card application",
			description = "Validates customer details, calculates or reuses credit score, applies approval rules, and persists the decision."
	)
	@ApiResponses({
			@ApiResponse(responseCode = "201", description = "Application submitted and processed",
					content = @Content(schema = @Schema(implementation = ApplicationResponseDTO.class))),
			@ApiResponse(responseCode = "400", description = "Validation or input error",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "409", description = "Duplicate application conflict",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "422", description = "Unsupported stored credit score",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<ApplicationResponseDTO> submitApplication(
			@Valid @RequestBody ApplicationRequestDTO request
	) {
		ApplicationResponseDTO response = applicationService.submitApplication(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@GetMapping
	@Operation(
			summary = "List authenticated customer's applications",
			description = "Returns all credit card applications linked to the signed-in customer account."
	)
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Applications retrieved"),
			@ApiResponse(responseCode = "401", description = "Authentication required",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<List<ApplicationResponseDTO>> getMyApplications(
			@Parameter(hidden = true) Authentication authentication
	) {
		String email = authentication != null ? authentication.getName() : null;
		return ResponseEntity.ok(applicationService.getApplicationsForAccount(email));
	}

	@GetMapping("/{applicationId}")
	@Operation(
			summary = "Retrieve application details",
			description = "Returns the application decision and masked card metadata. Never exposes full card numbers or temporary PINs."
	)
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Application found",
					content = @Content(schema = @Schema(implementation = ApplicationResponseDTO.class))),
			@ApiResponse(responseCode = "400", description = "Invalid UUID format",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
			@ApiResponse(responseCode = "404", description = "Application not found",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<ApplicationResponseDTO> getApplicationById(
			@PathVariable UUID applicationId
	) {
		ApplicationResponseDTO response = applicationService.getApplicationById(applicationId);
		return ResponseEntity.ok(response);
	}
}

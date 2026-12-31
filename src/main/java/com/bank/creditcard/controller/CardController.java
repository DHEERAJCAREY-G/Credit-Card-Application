package com.bank.creditcard.controller;

import com.bank.creditcard.dto.CardSummaryDTO;
import com.bank.creditcard.dto.ErrorResponseDTO;
import com.bank.creditcard.dto.PinChangeRequestDTO;
import com.bank.creditcard.dto.PinChangeResponseDTO;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.service.PinService;
import com.bank.creditcard.util.CardNumberGenerator;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Locale;

/**
 * REST controller for credit card listing and first-time PIN management.
 */
@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
@Tag(name = "Cards", description = "Credit card listing and first-time PIN change")
public class CardController {

	private final PinService pinService;
	private final CreditCardRepository creditCardRepository;
	private final CardNumberGenerator cardNumberGenerator;

	@GetMapping
	@Transactional(readOnly = true)
	@Operation(
			summary = "List authenticated customer's credit cards",
			description = "Returns masked credit card summaries belonging to the signed-in customer."
	)
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Cards retrieved"),
			@ApiResponse(responseCode = "401", description = "Authentication required",
					content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
	})
	public ResponseEntity<List<CardSummaryDTO>> getMyCards(
			@Parameter(hidden = true) Authentication authentication) {
		if (authentication == null || authentication.getName() == null) {
			return ResponseEntity.ok(List.of());
		}
		String email = authentication.getName().strip().toLowerCase(Locale.ROOT);
		List<CardSummaryDTO> cards = creditCardRepository.findByAccountEmailOrderByCreatedAtDesc(email)
				.stream()
				.map(card -> CardSummaryDTO.builder()
						.cardId(card.getCardId())
						.applicationId(card.getApplication().getApplicationId())
						.customerId(card.getCustomer().getCustomerId())
						.cardholderName(card.getCustomer().getFullName())
						.cardType(card.getCardType())
						.maskedCardNumber(cardNumberGenerator.maskCardNumber(card.getCardNumber()))
						.creditLimit(card.getCreditLimit())
						.firstTimeLogin(card.isFirstTimeLogin())
						.createdAt(card.getCreatedAt())
						.updatedAt(card.getUpdatedAt())
						.build())
				.toList();
		return ResponseEntity.ok(cards);
	}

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

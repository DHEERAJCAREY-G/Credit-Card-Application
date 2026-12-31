package com.bank.creditcard.controller;

import com.bank.creditcard.dto.PinChangeRequestDTO;
import com.bank.creditcard.dto.PinChangeResponseDTO;
import com.bank.creditcard.exception.InvalidPinException;
import com.bank.creditcard.exception.TooManyPinAttemptsException;
import com.bank.creditcard.repository.CreditCardRepository;
import com.bank.creditcard.service.PinService;
import com.bank.creditcard.util.CardNumberGenerator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CardController.class)
@AutoConfigureMockMvc(addFilters = false)
class CardControllerTest {

	private static final String VALID_PIN_JSON = """
			{
			  "cardNumber": "0000123456789012",
			  "temporaryPin": "1234",
			  "documentNumber": "TEST12345",
			  "newPin": "5678",
			  "confirmPin": "5678"
			}
			""";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private PinService pinService;

	@MockitoBean
	private CreditCardRepository creditCardRepository;

	@MockitoBean
	private CardNumberGenerator cardNumberGenerator;

	@Test
	void changePin_shouldReturnOkOnSuccess() throws Exception {
		PinChangeResponseDTO response = PinChangeResponseDTO.builder()
				.maskedCardNumber("************9012")
				.status("SUCCESS")
				.message("PIN changed successfully.")
				.firstTimeLogin(false)
				.build();

		when(pinService.changeInitialPin(any(PinChangeRequestDTO.class))).thenReturn(response);

		mockMvc.perform(put("/api/cards/change-pin")
						.contentType(MediaType.APPLICATION_JSON)
						.content(VALID_PIN_JSON))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("SUCCESS"))
				.andExpect(jsonPath("$.maskedCardNumber").value("************9012"))
				.andExpect(jsonPath("$.firstTimeLogin").value(false));
	}

	@Test
	void changePin_shouldReturnBadRequestWhenCardNumberInvalid() throws Exception {
		String invalidJson = """
				{
				  "cardNumber": "1234",
				  "temporaryPin": "1234",
				  "documentNumber": "TEST12345",
				  "newPin": "5678",
				  "confirmPin": "5678"
				}
				""";

		mockMvc.perform(put("/api/cards/change-pin")
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidJson))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fieldErrors.cardNumber").value("Card number must be exactly 16 digits"));
	}

	@Test
	void changePin_shouldReturnBadRequestWhenPinInvalid() throws Exception {
		when(pinService.changeInitialPin(any(PinChangeRequestDTO.class)))
				.thenThrow(new InvalidPinException("Invalid temporary PIN"));

		mockMvc.perform(put("/api/cards/change-pin")
						.contentType(MediaType.APPLICATION_JSON)
						.content(VALID_PIN_JSON))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("Invalid temporary PIN"));
	}

	@Test
	void changePin_shouldReturnTooManyRequestsWhenLockedOut() throws Exception {
		when(pinService.changeInitialPin(any(PinChangeRequestDTO.class)))
				.thenThrow(new TooManyPinAttemptsException("Too many failed PIN change attempts."));

		mockMvc.perform(put("/api/cards/change-pin")
						.contentType(MediaType.APPLICATION_JSON)
						.content(VALID_PIN_JSON))
				.andExpect(status().isTooManyRequests())
				.andExpect(jsonPath("$.status").value(429));
	}
}

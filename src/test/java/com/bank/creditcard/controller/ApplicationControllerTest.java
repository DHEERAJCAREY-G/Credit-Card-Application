package com.bank.creditcard.controller;

import com.bank.creditcard.dto.ApplicationRequestDTO;
import com.bank.creditcard.dto.ApplicationResponseDTO;
import com.bank.creditcard.enums.ApplicationStatus;
import com.bank.creditcard.enums.CardType;
import com.bank.creditcard.exception.ApplicationNotFoundException;
import com.bank.creditcard.exception.DuplicateApplicationException;
import com.bank.creditcard.service.ApplicationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ApplicationController.class)
@AutoConfigureMockMvc(addFilters = false)
class ApplicationControllerTest {

	private static final String VALID_REQUEST_JSON = """
			{
			  "fullName": "Demo User",
			  "email": "demo@example.com",
			  "phoneNumber": "9000000000",
			  "dateOfBirth": "2000-01-01",
			  "address": "Hyderabad",
			  "employmentType": "SALARIED",
			  "employerName": "Example Technologies",
			  "annualSalary": 250000,
			  "existingCardCount": 1,
			  "documentType": "PASSPORT",
			  "documentNumber": "TEST12345"
			}
			""";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private ApplicationService applicationService;

	@Test
	void submitApplication_shouldReturnCreatedWhenValid() throws Exception {
		UUID applicationId = UUID.randomUUID();
		ApplicationResponseDTO response = ApplicationResponseDTO.builder()
				.applicationId(applicationId)
				.creditScore(500)
				.status(ApplicationStatus.APPROVED)
				.cardType(CardType.PLATINUM)
				.creditLimit(new BigDecimal("40000.00"))
				.maskedCardNumber("************9012")
				.build();

		when(applicationService.submitApplication(any(ApplicationRequestDTO.class))).thenReturn(response);

		mockMvc.perform(post("/api/applications")
						.contentType(MediaType.APPLICATION_JSON)
						.content(VALID_REQUEST_JSON))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.applicationId").value(applicationId.toString()))
				.andExpect(jsonPath("$.status").value("APPROVED"))
				.andExpect(jsonPath("$.cardType").value("PLATINUM"))
				.andExpect(jsonPath("$.creditLimit").value(40000.00));
	}

	@Test
	void submitApplication_shouldReturnBadRequestWhenEmailInvalid() throws Exception {
		String invalidJson = """
				{
				  "fullName": "Demo User",
				  "email": "not-an-email",
				  "phoneNumber": "9000000000",
				  "dateOfBirth": "2000-01-01",
				  "address": "Hyderabad",
				  "employmentType": "SALARIED",
				  "annualSalary": 250000,
				  "existingCardCount": 1,
				  "documentType": "PASSPORT",
				  "documentNumber": "TEST12345"
				}
				""";

		mockMvc.perform(post("/api/applications")
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidJson))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400))
				.andExpect(jsonPath("$.fieldErrors.email").value("Invalid email format"));
	}

	@Test
	void submitApplication_shouldReturnConflictWhenDuplicate() throws Exception {
		when(applicationService.submitApplication(any(ApplicationRequestDTO.class)))
				.thenThrow(new DuplicateApplicationException("An application already exists for this customer."));

		mockMvc.perform(post("/api/applications")
						.contentType(MediaType.APPLICATION_JSON)
						.content(VALID_REQUEST_JSON))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.status").value(409));
	}

	@Test
	void getApplicationById_shouldReturnOkWhenFound() throws Exception {
		UUID applicationId = UUID.randomUUID();
		ApplicationResponseDTO response = ApplicationResponseDTO.builder()
				.applicationId(applicationId)
				.status(ApplicationStatus.DOCUMENTS_REQUIRED)
				.creditScore(50)
				.build();

		when(applicationService.getApplicationById(applicationId)).thenReturn(response);

		mockMvc.perform(get("/api/applications/{id}", applicationId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.applicationId").value(applicationId.toString()))
				.andExpect(jsonPath("$.status").value("DOCUMENTS_REQUIRED"));
	}

	@Test
	void getApplicationById_shouldReturnNotFoundWhenMissing() throws Exception {
		UUID applicationId = UUID.randomUUID();
		when(applicationService.getApplicationById(applicationId))
				.thenThrow(new ApplicationNotFoundException("Application not found"));

		mockMvc.perform(get("/api/applications/{id}", applicationId))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.status").value(404));
	}
}

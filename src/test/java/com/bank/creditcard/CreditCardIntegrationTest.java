package com.bank.creditcard;

import com.bank.creditcard.entity.PinAudit;
import com.bank.creditcard.repository.PinAuditRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end integration test executing against the isolated in-memory H2
 * {@code test} profile. Never connects to the Neon cloud database.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
		"app.security.expose-temporary-credentials=true",
		"app.security.max-pin-attempts=3"
})
class CreditCardIntegrationTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private PinAuditRepository pinAuditRepository;

	private String fetchCsrfToken(MockHttpSession session) throws Exception {
		MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf").session(session))
				.andExpect(status().isOk())
				.andReturn();
		return JsonPath.read(csrfResult.getResponse().getContentAsString(), "$.token");
	}

	@Test
	void fullApplicationApprovalAndPinChangeFlow_shouldSucceedOnH2() throws Exception {
		// 1. Health endpoint must be reachable without authentication.
		mockMvc.perform(get("/api/health"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("UP"));

		// 1b. Protected endpoints require authentication.
		mockMvc.perform(get("/api/applications"))
				.andExpect(status().isUnauthorized());

		// 1c. Register & sign in customer.
		MockHttpSession session = new MockHttpSession();
		String csrfToken = fetchCsrfToken(session);

		mockMvc.perform(post("/api/auth/register")
						.session(session)
						.header("X-CSRF-TOKEN", csrfToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{
								  "fullName": "Integration User",
								  "email": "integration@example.com",
								  "password": "StrongPass1234!",
								  "confirmPassword": "StrongPass1234!",
								  "securityAnswers": [
								    { "question": "FIRST_PET", "answer": "fluffy" },
								    { "question": "FAVORITE_BOOK", "answer": "dune" }
								  ]
								}
								"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.email").value("integration@example.com"));

		mockMvc.perform(post("/api/auth/login")
						.session(session)
						.header("X-CSRF-TOKEN", csrfToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{
								  "email": "integration@example.com",
								  "password": "StrongPass1234!"
								}
								"""))
				.andExpect(status().isOk());

		String authCsrf = fetchCsrfToken(session);

		// 1d. Update profile via PUT /api/auth/me and verify persisted via GET /api/auth/me.
		mockMvc.perform(put("/api/auth/me")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{
								  "fullName": "Integration User Updated",
								  "mobile": "9000000000",
								  "houseFlatNumber": "Flat 402",
								  "streetArea": "Indiranagar",
								  "city": "Bengaluru",
								  "state": "Karnataka",
								  "pinCode": "560038",
								  "country": "India",
								  "employmentStatus": "salaried",
								  "employerName": "Example Technologies",
								  "jobTitle": "Engineer",
								  "annualIncome": 250000
								}
								"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.fullName").value("Integration User Updated"))
				.andExpect(jsonPath("$.city").value("Bengaluru"))
				.andExpect(jsonPath("$.pinCode").value("560038"));

		mockMvc.perform(get("/api/auth/me").session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.fullName").value("Integration User Updated"))
				.andExpect(jsonPath("$.employerName").value("Example Technologies"));

		// 1e. Save, read, and delete application draft in DB.
		mockMvc.perform(put("/api/applications/draft")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{
								  "fullName": "Integration User Updated",
								  "city": "Bengaluru"
								}
								"""))
				.andExpect(status().isNoContent());

		mockMvc.perform(get("/api/applications/draft").session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.city").value("Bengaluru"));

		mockMvc.perform(delete("/api/applications/draft")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf))
				.andExpect(status().isNoContent());

		mockMvc.perform(get("/api/applications/draft").session(session))
				.andExpect(status().isNoContent());

		// 2. Submit Platinum application (salary 250000, cards 1 -> score 500 -> APPROVED PLATINUM 40000).
		String platinumRequest = """
				{
				  "fullName": "Integration User",
				  "email": "integration@example.com",
				  "phoneNumber": "9000000000",
				  "dateOfBirth": "1998-05-15",
				  "address": "Hyderabad",
				  "employmentType": "SALARIED",
				  "employerName": "Example Technologies",
				  "annualSalary": 250000,
				  "existingCardCount": 1,
				  "documentType": "PASSPORT",
				  "documentNumber": "INTG12345"
				}
				""";

		MvcResult submitResult = mockMvc.perform(post("/api/applications")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(platinumRequest))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.creditScore").value(500))
				.andExpect(jsonPath("$.status").value("APPROVED"))
				.andExpect(jsonPath("$.cardType").value("PLATINUM"))
				.andExpect(jsonPath("$.creditLimit").value(40000.00))
				.andExpect(jsonPath("$.firstTimeLogin").value(true))
				.andExpect(jsonPath("$.temporaryCardNumber").exists())
				.andExpect(jsonPath("$.temporaryPin").exists())
				.andReturn();

		String submitBody = submitResult.getResponse().getContentAsString();
		String applicationId = JsonPath.read(submitBody, "$.applicationId");
		String customerId = JsonPath.read(submitBody, "$.customerId");
		String tempCardNumber = JsonPath.read(submitBody, "$.temporaryCardNumber");
		String tempPin = JsonPath.read(submitBody, "$.temporaryPin");

		// 3. Subsequent GET must mask card number and NEVER expose temporary credentials.
		mockMvc.perform(get("/api/applications/{applicationId}", applicationId).session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.maskedCardNumber").value("************" + tempCardNumber.substring(12)))
				.andExpect(jsonPath("$.temporaryCardNumber").doesNotExist())
				.andExpect(jsonPath("$.temporaryPin").doesNotExist());

		// 3b. Customer's application & card listing endpoints return the persisted records.
		mockMvc.perform(get("/api/applications").session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].applicationId").value(applicationId));

		mockMvc.perform(get("/api/cards").session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].maskedCardNumber").value("************" + tempCardNumber.substring(12)))
				.andExpect(jsonPath("$[0].firstTimeLogin").value(true));

		// 4. Credit score endpoint must return stored score.
		mockMvc.perform(get("/api/credit-scores/{customerId}", customerId).session(session))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.creditScore").value(500));

		// 5. Duplicate submission must return 409 Conflict.
		mockMvc.perform(post("/api/applications")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(platinumRequest))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.status").value(409));

		// 6. Wrong temporary PIN must return 400 and persist a FAILED audit row.
		String wrongTempPin = tempPin.equals("0000") ? "0001" : "0000";
		String wrongPinRequest = """
				{
				  "cardNumber": "%s",
				  "temporaryPin": "%s",
				  "documentNumber": "INTG12345",
				  "newPin": "9999",
				  "confirmPin": "9999"
				}
				""".formatted(tempCardNumber, wrongTempPin);

		mockMvc.perform(put("/api/cards/change-pin")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(wrongPinRequest))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400));

		// 7. Valid first-time PIN change must succeed (200 OK) and set firstTimeLogin = false.
		String newPin = tempPin.equals("5678") ? "4321" : "5678";
		String validPinRequest = """
				{
				  "cardNumber": "%s",
				  "temporaryPin": "%s",
				  "documentNumber": "INTG12345",
				  "newPin": "%s",
				  "confirmPin": "%s"
				}
				""".formatted(tempCardNumber, tempPin, newPin, newPin);

		mockMvc.perform(put("/api/cards/change-pin")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(validPinRequest))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("SUCCESS"))
				.andExpect(jsonPath("$.firstTimeLogin").value(false));

		// 8. Attempting first-time PIN change a second time must return 409 Conflict.
		mockMvc.perform(put("/api/cards/change-pin")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(validPinRequest))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.status").value(409));

		// 9. Verify audit trail committed BOTH FAILED and SUCCESS records (noRollbackFor worked!).
		List<PinAudit> audits = pinAuditRepository.findAll();
		assertEquals(2, audits.size());
		assertTrue(audits.stream().anyMatch(a -> "FAILED".equals(a.getStatus())));
		assertTrue(audits.stream().anyMatch(a -> "SUCCESS".equals(a.getStatus())));
		assertFalse(audits.stream().anyMatch(a -> a.getAction().contains(tempPin) || a.getAction().contains(newPin)));

		// 10. Low-salary application (score 50 -> DOCUMENTS_REQUIRED, no card generated).
		String docsRequiredRequest = """
				{
				  "fullName": "Docs User",
				  "email": "docs@example.com",
				  "phoneNumber": "9111111111",
				  "dateOfBirth": "2001-01-01",
				  "address": "Bengaluru",
				  "employmentType": "SALARIED",
				  "annualSalary": 30000,
				  "existingCardCount": 0,
				  "documentType": "PAN",
				  "documentNumber": "DOCSTEST1"
				}
				""";

		mockMvc.perform(post("/api/applications")
						.session(session)
						.header("X-CSRF-TOKEN", authCsrf)
						.contentType(MediaType.APPLICATION_JSON)
						.content(docsRequiredRequest))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.creditScore").value(50))
				.andExpect(jsonPath("$.status").value("DOCUMENTS_REQUIRED"))
				.andExpect(jsonPath("$.cardType").doesNotExist())
				.andExpect(jsonPath("$.creditLimit").doesNotExist())
				.andExpect(jsonPath("$.temporaryCardNumber").doesNotExist())
				.andExpect(jsonPath("$.temporaryPin").doesNotExist());
	}

	@Test
	void openApiSpec_shouldIncludeAllApplicationEndpoints() throws Exception {
		mockMvc.perform(get("/v3/api-docs"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.components.securitySchemes.csrfToken").exists())
				.andExpect(jsonPath("$.paths['/api/auth/csrf'].get").exists())
				.andExpect(jsonPath("$.paths['/api/auth/register'].post").exists())
				.andExpect(jsonPath("$.paths['/api/auth/login'].post").exists())
				.andExpect(jsonPath("$.paths['/api/auth/me'].get").exists())
				.andExpect(jsonPath("$.paths['/api/auth/me'].put").exists())
				.andExpect(jsonPath("$.paths['/api/auth/logout'].post").exists())
				.andExpect(jsonPath("$.paths['/api/auth/forgot-password'].post").exists())
				.andExpect(jsonPath("$.paths['/api/auth/reset-password'].post").exists())
				.andExpect(jsonPath("$.paths['/api/health'].get").exists())
				.andExpect(jsonPath("$.paths['/api/applications'].get").exists())
				.andExpect(jsonPath("$.paths['/api/applications'].post").exists())
				.andExpect(jsonPath("$.paths['/api/applications/{applicationId}'].get").exists())
				.andExpect(jsonPath("$.paths['/api/applications/draft'].get").exists())
				.andExpect(jsonPath("$.paths['/api/applications/draft'].put").exists())
				.andExpect(jsonPath("$.paths['/api/applications/draft'].delete").exists())
				.andExpect(jsonPath("$.paths['/api/credit-scores/{customerId}'].get").exists())
				.andExpect(jsonPath("$.paths['/api/cards'].get").exists())
				.andExpect(jsonPath("$.paths['/api/cards/change-pin'].put").exists());
	}
}

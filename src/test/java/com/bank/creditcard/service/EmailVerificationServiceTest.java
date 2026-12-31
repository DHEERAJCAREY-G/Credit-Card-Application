package com.bank.creditcard.service;

import com.bank.creditcard.exception.InvalidEmailException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class EmailVerificationServiceTest {

	private static final String API_URL = "https://emailvalidation.abstractapi.com/v1/";
	private static final String TEST_API_KEY = "test-api-key";

	private MockRestServiceServer mockServer;
	private EmailVerificationService service;

	@BeforeEach
	void setUp() {
		RestClient.Builder builder = RestClient.builder();
		mockServer = MockRestServiceServer.bindTo(builder).build();
		service = new EmailVerificationService(builder.build(), true, API_URL, TEST_API_KEY, true);
	}

	@Test
	void verifyEmail_shouldSkipWhenDisabled() {
		EmailVerificationService disabledService =
				new EmailVerificationService(RestClient.create(), false, API_URL, "", true);

		assertDoesNotThrow(() -> disabledService.verifyEmail("any@example.com"));
	}

	@Test
	void verifyEmail_shouldFailFastWhenEnabledWithoutApiKey() {
		EmailVerificationService misconfigured =
				new EmailVerificationService(RestClient.create(), true, API_URL, "   ", true);

		assertThrows(IllegalStateException.class, () -> misconfigured.verifyEmail("user@example.com"));
	}

	@Test
	void verifyEmail_shouldAcceptDeliverableEmail() {
		String responseJson = """
				{
				  "email": "real@gmail.com",
				  "autocorrect": "",
				  "deliverability": "DELIVERABLE",
				  "is_valid_format": { "value": true, "text": "TRUE" },
				  "is_disposable_email": { "value": false, "text": "FALSE" },
				  "is_mx_found": { "value": true, "text": "TRUE" },
				  "is_smtp_valid": { "value": true, "text": "TRUE" }
				}
				""";

		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=real@gmail.com"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withSuccess(responseJson, MediaType.APPLICATION_JSON));

		assertDoesNotThrow(() -> service.verifyEmail("Real@Gmail.com"));
		mockServer.verify();
	}

	@Test
	void verifyEmail_shouldRejectUndeliverableEmailWithAutocorrectHint() {
		String responseJson = """
				{
				  "email": "user@gmial.com",
				  "autocorrect": "user@gmail.com",
				  "deliverability": "UNDELIVERABLE",
				  "is_valid_format": { "value": true, "text": "TRUE" },
				  "is_disposable_email": { "value": false, "text": "FALSE" },
				  "is_mx_found": { "value": false, "text": "FALSE" },
				  "is_smtp_valid": { "value": false, "text": "FALSE" }
				}
				""";

		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=user@gmial.com"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withSuccess(responseJson, MediaType.APPLICATION_JSON));

		InvalidEmailException ex = assertThrows(InvalidEmailException.class, () -> service.verifyEmail("user@gmial.com"));
		assertTrue(ex.getMessage().contains("user@gmail.com"));
		mockServer.verify();
	}

	@Test
	void verifyEmail_shouldRejectDisposableEmail() {
		String responseJson = """
				{
				  "email": "temp@mailinator.com",
				  "autocorrect": "",
				  "deliverability": "DELIVERABLE",
				  "is_valid_format": { "value": true, "text": "TRUE" },
				  "is_disposable_email": { "value": true, "text": "TRUE" },
				  "is_mx_found": { "value": true, "text": "TRUE" },
				  "is_smtp_valid": { "value": true, "text": "TRUE" }
				}
				""";

		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=temp@mailinator.com"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withSuccess(responseJson, MediaType.APPLICATION_JSON));

		InvalidEmailException ex = assertThrows(InvalidEmailException.class, () -> service.verifyEmail("temp@mailinator.com"));
		assertTrue(ex.getMessage().toLowerCase().contains("disposable"));
		mockServer.verify();
	}

	@Test
	void verifyEmail_shouldRejectMissingMxRecords() {
		String responseJson = """
				{
				  "email": "user@nomx.invalid",
				  "autocorrect": "",
				  "deliverability": "UNKNOWN",
				  "is_valid_format": { "value": true, "text": "TRUE" },
				  "is_disposable_email": { "value": false, "text": "FALSE" },
				  "is_mx_found": { "value": false, "text": "FALSE" },
				  "is_smtp_valid": { "value": false, "text": "FALSE" }
				}
				""";

		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=user@nomx.invalid"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withSuccess(responseJson, MediaType.APPLICATION_JSON));

		assertThrows(InvalidEmailException.class, () -> service.verifyEmail("user@nomx.invalid"));
		mockServer.verify();
	}

	@Test
	void verifyEmail_shouldAllowUnknownDeliverabilityWhenMxExists() {
		String responseJson = """
				{
				  "email": "employee@company.com",
				  "autocorrect": "",
				  "deliverability": "UNKNOWN",
				  "is_valid_format": { "value": true, "text": "TRUE" },
				  "is_disposable_email": { "value": false, "text": "FALSE" },
				  "is_mx_found": { "value": true, "text": "TRUE" },
				  "is_smtp_valid": { "value": false, "text": "FALSE" }
				}
				""";

		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=employee@company.com"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withSuccess(responseJson, MediaType.APPLICATION_JSON));

		assertDoesNotThrow(() -> service.verifyEmail("employee@company.com"));
		mockServer.verify();
	}

	@Test
	void verifyEmail_shouldThrowSafeErrorWithoutLeakingApiKeyWhenUpstreamFails() {
		mockServer.expect(requestTo(API_URL + "?api_key=" + TEST_API_KEY + "&email=user@example.com"))
				.andExpect(method(HttpMethod.GET))
				.andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

		IllegalStateException ex = assertThrows(IllegalStateException.class, () -> service.verifyEmail("user@example.com"));
		assertTrue(!ex.getMessage().contains(TEST_API_KEY));
		mockServer.verify();
	}
}

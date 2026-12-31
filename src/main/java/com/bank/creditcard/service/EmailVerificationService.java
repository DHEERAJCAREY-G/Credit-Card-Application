package com.bank.creditcard.service;

import com.bank.creditcard.dto.AbstractEmailValidationResponse;
import com.bank.creditcard.exception.InvalidEmailException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Locale;

/**
 * Verifies whether an applicant's email address is real and deliverable using
 * the Abstract API Email Validation service.
 *
 * <p>Disabled by default so local development and automated tests run without
 * external network calls or API keys. Enable via {@code EMAIL_VERIFICATION_ENABLED=true}
 * and supply {@code ABSTRACT_API_KEY} through environment variables.
 */
@Slf4j
@Service
public class EmailVerificationService {

	private final RestClient restClient;
	private final boolean enabled;
	private final String apiUrl;
	private final String apiKey;
	private final boolean rejectDisposable;

	public EmailVerificationService(
			RestClient emailVerificationRestClient,
			@Value("${app.email-verification.enabled:false}") boolean enabled,
			@Value("${app.email-verification.api-url:https://emailvalidation.abstractapi.com/v1/}") String apiUrl,
			@Value("${app.email-verification.api-key:}") String apiKey,
			@Value("${app.email-verification.reject-disposable:true}") boolean rejectDisposable
	) {
		this.restClient = emailVerificationRestClient;
		this.enabled = enabled;
		this.apiUrl = apiUrl;
		this.apiKey = apiKey;
		this.rejectDisposable = rejectDisposable;
	}

	/**
	 * Verifies the given email address when email verification is enabled.
	 *
	 * @throws InvalidEmailException when Abstract API reports the email as invalid,
	 *                               undeliverable, disposable (if configured), or lacking MX records
	 */
	public void verifyEmail(String rawEmail) {
		if (!enabled) {
			return;
		}
		if (apiKey == null || apiKey.isBlank()) {
			throw new IllegalStateException(
					"Email verification is enabled, but ABSTRACT_API_KEY is not configured."
			);
		}

		String email = rawEmail.trim().toLowerCase(Locale.ROOT);
		URI requestUri = UriComponentsBuilder.fromUriString(apiUrl)
				.queryParam("api_key", apiKey)
				.queryParam("email", email)
				.build()
				.encode()
				.toUri();

		AbstractEmailValidationResponse response;
		try {
			response = restClient.get()
					.uri(requestUri)
					.retrieve()
					.body(AbstractEmailValidationResponse.class);
		} catch (RestClientException ex) {
			// Never log requestUri or ex.getMessage() directly if it could contain api_key.
			log.error("Abstract API email verification request failed: {}", ex.getClass().getSimpleName());
			throw new IllegalStateException("Email verification service is temporarily unavailable.");
		}

		if (response == null) {
			log.error("Abstract API returned an empty response body.");
			throw new IllegalStateException("Email verification service returned an empty response.");
		}

		evaluateResponse(response);
	}

	private void evaluateResponse(AbstractEmailValidationResponse response) {
		if (isFlagFalse(response.isValidFormat())) {
			throw new InvalidEmailException("Email address format is invalid.");
		}

		if ("UNDELIVERABLE".equalsIgnoreCase(response.deliverability())) {
			String suggestion = (response.autocorrect() != null && !response.autocorrect().isBlank())
					? " Did you mean " + response.autocorrect() + "?"
					: "";
			throw new InvalidEmailException(
					"Email address appears to be undeliverable or does not exist." + suggestion
			);
		}

		if (rejectDisposable && isFlagTrue(response.isDisposableEmail())) {
			throw new InvalidEmailException("Disposable email addresses are not allowed.");
		}

		if (isFlagFalse(response.isMxFound())) {
			throw new InvalidEmailException("Email domain does not have valid mail exchange (MX) records.");
		}

		// Intentionally allow RISKY and UNKNOWN because many corporate/catch-all mail
		// servers block SMTP probing even for legitimate mailboxes.
	}

	private boolean isFlagTrue(AbstractEmailValidationResponse.ValidationFlag flag) {
		return flag != null && Boolean.TRUE.equals(flag.value());
	}

	private boolean isFlagFalse(AbstractEmailValidationResponse.ValidationFlag flag) {
		return flag != null && Boolean.FALSE.equals(flag.value());
	}
}

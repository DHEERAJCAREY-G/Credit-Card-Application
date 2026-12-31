package com.bank.creditcard.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configures OpenAPI 3 / Swagger UI metadata and CSRF header authorization
 * for all Credit Card Application REST APIs.
 */
@Configuration
public class SwaggerConfig {

	private static final String CSRF_SCHEME_NAME = "csrfToken";

	@Bean
	public OpenAPI creditCardOpenApi() {
		return new OpenAPI()
				.info(new Info()
						.title("NIVORA Credit Card Application & Approval API")
						.version("1.0.0")
						.description("Complete REST API covering customer authentication, profile management, "
								+ "application drafts & submission, credit score lookup, card listing, and first-time PIN setup. "
								+ "For POST/PUT/DELETE requests in Swagger UI: call GET /api/auth/csrf first, click 'Authorize', "
								+ "and paste the returned token into X-CSRF-TOKEN.")
						.contact(new Contact().name("NIVORA Credit Card Team")))
				.components(new Components()
						.addSecuritySchemes(CSRF_SCHEME_NAME, new SecurityScheme()
								.type(SecurityScheme.Type.APIKEY)
								.in(SecurityScheme.In.HEADER)
								.name("X-CSRF-TOKEN")
								.description("CSRF token obtained from GET /api/auth/csrf (session cookie JSESSIONID is sent automatically by the browser)")))
				.addSecurityItem(new SecurityRequirement().addList(CSRF_SCHEME_NAME));
	}
}

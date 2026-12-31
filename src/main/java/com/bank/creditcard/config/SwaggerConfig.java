package com.bank.creditcard.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configures OpenAPI 3 / Swagger UI metadata for the Credit Card Application
 * and Approval System backend APIs.
 */
@Configuration
public class SwaggerConfig {

	@Bean
	public OpenAPI creditCardOpenApi() {
		return new OpenAPI()
				.info(new Info()
						.title("Credit Card Application & Approval API")
						.version("1.0.0")
						.description("REST API for submitting credit card applications, calculating credit scores, "
								+ "approving cards, and performing first-time PIN changes.")
						.contact(new Contact().name("Backend Team - HCLTech Hackathon")));
	}
}

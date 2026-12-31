package com.bank.creditcard.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * Configures HTTP client beans with bounded connect and read timeouts so
 * external API latency never stalls application threads indefinitely.
 */
@Configuration
public class RestClientConfig {

	@Bean
	public RestClient emailVerificationRestClient() {
		SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
		requestFactory.setConnectTimeout(Duration.ofSeconds(5));
		requestFactory.setReadTimeout(Duration.ofSeconds(5));

		return RestClient.builder()
				.requestFactory(requestFactory)
				.build();
	}
}

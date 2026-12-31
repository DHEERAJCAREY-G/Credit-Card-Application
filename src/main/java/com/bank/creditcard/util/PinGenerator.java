package com.bank.creditcard.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * Generates cryptographically strong random 4-digit temporary PINs.
 */
@Component
public class PinGenerator {

	private static final int PIN_UPPER_BOUND = 10_000;

	private final SecureRandom secureRandom = new SecureRandom();

	/**
	 * Generates a random 4-digit PIN as a {@link String}, preserving leading zeros
	 * (for example, {@code 7} is returned as {@code "0007"}).
	 */
	public String generateTemporaryPin() {
		return String.format("%04d", secureRandom.nextInt(PIN_UPPER_BOUND));
	}
}

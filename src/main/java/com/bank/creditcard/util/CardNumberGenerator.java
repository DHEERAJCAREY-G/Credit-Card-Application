package com.bank.creditcard.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * Generates mock 16-digit credit card numbers using {@link SecureRandom}
 * and masks card numbers for safe API responses.
 */
@Component
public class CardNumberGenerator {

	private static final int CARD_NUMBER_LENGTH = 16;
	private static final int VISIBLE_DIGITS = 4;
	private static final String MASK_PREFIX = "************";

	private final SecureRandom secureRandom = new SecureRandom();

	/**
	 * Generates a random 16-digit numeric card number as a {@link String},
	 * preserving leading zeros.
	 */
	public String generateCardNumber() {
		StringBuilder cardNumber = new StringBuilder(CARD_NUMBER_LENGTH);
		for (int i = 0; i < CARD_NUMBER_LENGTH; i++) {
			cardNumber.append(secureRandom.nextInt(10));
		}
		return cardNumber.toString();
	}

	/**
	 * Masks all digits except the last 4 (for example, {@code ************9012}).
	 */
	public String maskCardNumber(String cardNumber) {
		if (cardNumber == null || cardNumber.length() < VISIBLE_DIGITS) {
			return null;
		}
		return MASK_PREFIX + cardNumber.substring(cardNumber.length() - VISIBLE_DIGITS);
	}
}

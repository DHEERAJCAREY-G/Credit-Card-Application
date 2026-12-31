package com.bank.creditcard.exception;

/**
 * Thrown when a stored credit score does not map to any supported approval rule.
 */
public class UnsupportedCreditScoreException extends RuntimeException {

	public UnsupportedCreditScoreException(String message) {
		super(message);
	}
}

package com.bank.creditcard.exception;

/**
 * Thrown when too many failed first-time PIN change attempts have occurred for a card.
 */
public class TooManyPinAttemptsException extends RuntimeException {

	public TooManyPinAttemptsException(String message) {
		super(message);
	}
}

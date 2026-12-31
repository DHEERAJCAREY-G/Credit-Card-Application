package com.bank.creditcard.exception;

/**
 * Thrown when a PIN fails format, verification, confirmation, or reuse checks.
 */
public class InvalidPinException extends RuntimeException {

	public InvalidPinException(String message) {
		super(message);
	}
}

package com.bank.creditcard.exception;

/**
 * Thrown when an email address fails external verification checks
 * (invalid format, undeliverable mailbox, disposable domain, or missing MX records).
 */
public class InvalidEmailException extends RuntimeException {

	public InvalidEmailException(String message) {
		super(message);
	}
}

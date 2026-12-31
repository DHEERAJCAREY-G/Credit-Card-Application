package com.bank.creditcard.exception;

/**
 * Thrown when a requested credit card application cannot be found.
 */
public class ApplicationNotFoundException extends RuntimeException {

	public ApplicationNotFoundException(String message) {
		super(message);
	}
}

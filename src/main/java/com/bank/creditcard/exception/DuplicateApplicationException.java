package com.bank.creditcard.exception;

/**
 * Thrown when a new application violates the configured duplicate-application policy.
 */
public class DuplicateApplicationException extends RuntimeException {

	public DuplicateApplicationException(String message) {
		super(message);
	}
}

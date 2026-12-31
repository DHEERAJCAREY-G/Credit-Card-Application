package com.bank.creditcard.exception;

/**
 * Thrown when identity document verification or validation fails.
 */
public class InvalidDocumentException extends RuntimeException {

	public InvalidDocumentException(String message) {
		super(message);
	}
}

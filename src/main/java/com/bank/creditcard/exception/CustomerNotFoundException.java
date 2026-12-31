package com.bank.creditcard.exception;

/**
 * Thrown when a requested customer record cannot be found.
 */
public class CustomerNotFoundException extends RuntimeException {

	public CustomerNotFoundException(String message) {
		super(message);
	}
}

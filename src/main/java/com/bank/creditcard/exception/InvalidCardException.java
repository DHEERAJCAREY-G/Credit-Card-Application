package com.bank.creditcard.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Thrown when a credit card lookup or state check fails (invalid format,
 * card not found, or first-time PIN change already completed).
 */
@Getter
public class InvalidCardException extends RuntimeException {

	private final HttpStatus status;

	public InvalidCardException(String message) {
		this(message, HttpStatus.BAD_REQUEST);
	}

	public InvalidCardException(String message, HttpStatus status) {
		super(message);
		this.status = status;
	}
}

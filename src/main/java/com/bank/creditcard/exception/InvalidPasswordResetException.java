package com.bank.creditcard.exception;

public class InvalidPasswordResetException
        extends RuntimeException {

    public InvalidPasswordResetException(String message) {
        super(message);
    }
}

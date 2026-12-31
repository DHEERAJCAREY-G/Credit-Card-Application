package com.bank.creditcard.enums;

/**
 * Lifecycle states for a credit card application.
 *
 * <p>No REJECTED status is defined here because the hackathon problem statement
 * does not specify a rejection scoring rule.
 */
public enum ApplicationStatus {
	PENDING,
	APPROVED,
	DOCUMENTS_REQUIRED
}

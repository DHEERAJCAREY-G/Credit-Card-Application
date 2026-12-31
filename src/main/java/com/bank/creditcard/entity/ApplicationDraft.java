package com.bank.creditcard.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Persists an authenticated customer's in-progress credit card application draft in the database.
 */
@Entity
@Table(name = "application_drafts")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ApplicationDraft {

	@Id
	@Column(name = "account_email", nullable = false, length = 254)
	private String accountEmail;

	@Column(name = "draft_json", nullable = false, columnDefinition = "TEXT")
	private String draftJson;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	public ApplicationDraft(String accountEmail, String draftJson) {
		this.accountEmail = accountEmail;
		this.draftJson = draftJson;
	}

	public void updateDraftJson(String draftJson) {
		this.draftJson = draftJson;
	}

	@PrePersist
	@PreUpdate
	protected void touch() {
		this.updatedAt = Instant.now();
	}
}

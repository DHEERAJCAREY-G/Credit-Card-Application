package com.bank.creditcard.controller;

import com.bank.creditcard.entity.ApplicationDraft;
import com.bank.creditcard.repository.ApplicationDraftRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Locale;

/**
 * Persists and retrieves in-progress credit card application drafts in the database
 * for the authenticated customer.
 */
@RestController
@RequestMapping("/api/applications/draft")
@RequiredArgsConstructor
public class ApplicationDraftController {

	private final ApplicationDraftRepository draftRepository;
	private final ObjectMapper objectMapper;

	@GetMapping
	@Transactional(readOnly = true)
	public ResponseEntity<JsonNode> getDraft(Authentication authentication) {
		if (authentication == null || authentication.getName() == null) {
			return ResponseEntity.noContent().build();
		}
		String email = normalizeEmail(authentication.getName());
		return draftRepository.findById(email)
				.map(draft -> {
					try {
						return ResponseEntity.ok(objectMapper.readTree(draft.getDraftJson()));
					} catch (Exception e) {
						return ResponseEntity.noContent().<JsonNode>build();
					}
				})
				.orElseGet(() -> ResponseEntity.noContent().build());
	}

	@PutMapping
	@Transactional
	public ResponseEntity<Void> saveDraft(
			Authentication authentication,
			@RequestBody JsonNode draftPayload
	) {
		if (authentication == null || authentication.getName() == null) {
			return ResponseEntity.noContent().build();
		}
		String email = normalizeEmail(authentication.getName());
		String json = objectMapper.writeValueAsString(draftPayload);
		ApplicationDraft draft = draftRepository.findById(email)
				.map(existing -> {
					existing.updateDraftJson(json);
					return existing;
				})
				.orElseGet(() -> new ApplicationDraft(email, json));
		draftRepository.save(draft);
		return ResponseEntity.noContent().build();
	}

	@DeleteMapping
	@Transactional
	public ResponseEntity<Void> deleteDraft(Authentication authentication) {
		if (authentication != null && authentication.getName() != null) {
			draftRepository.deleteById(normalizeEmail(authentication.getName()));
		}
		return ResponseEntity.noContent().build();
	}

	private String normalizeEmail(String email) {
		return email.strip().toLowerCase(Locale.ROOT);
	}
}

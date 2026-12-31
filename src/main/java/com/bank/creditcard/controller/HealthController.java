package com.bank.creditcard.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Health check controller used to verify that the backend service is running
 * and reachable by the frontend or monitoring tools.
 */
@RestController
@RequestMapping("/api/health")
public class HealthController {

	@GetMapping
	public ResponseEntity<Map<String, Object>> checkHealth() {
		Map<String, Object> response = new LinkedHashMap<>();
		response.put("status", "UP");
		response.put("service", "creditcard-backend");
		response.put("timestamp", Instant.now());

		return ResponseEntity.ok(response);
	}
}

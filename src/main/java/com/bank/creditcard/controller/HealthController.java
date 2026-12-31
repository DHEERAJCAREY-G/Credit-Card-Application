package com.bank.creditcard.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "Health", description = "Backend service availability check")
public class HealthController {

	@GetMapping
	@Operation(summary = "Check backend availability", description = "Returns service health status and UTC timestamp.")
	@ApiResponse(responseCode = "200", description = "Backend is up and running")
	public ResponseEntity<Map<String, Object>> checkHealth() {
		Map<String, Object> response = new LinkedHashMap<>();
		response.put("status", "UP");
		response.put("service", "creditcard-backend");
		response.put("timestamp", Instant.now());

		return ResponseEntity.ok(response);
	}
}

package com.bank.creditcard.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "CSRF token, registration, session login/logout, profile, and password recovery")
public class CsrfController {

    @GetMapping("/csrf")
    @Operation(
            summary = "Get CSRF token",
            description = "Generates and returns the session CSRF token and header name (X-CSRF-TOKEN) required for mutating requests."
    )
    @ApiResponse(responseCode = "200", description = "CSRF token retrieved")
    public CsrfToken getCsrfToken(@Parameter(hidden = true) CsrfToken csrfToken) {
        return csrfToken;
    }
}

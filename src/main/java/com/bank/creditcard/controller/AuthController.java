package com.bank.creditcard.controller;

import com.bank.creditcard.dto.request.RegisterRequest;
import com.bank.creditcard.dto.request.LoginRequest;

import com.bank.creditcard.dto.response.UserResponse;
import com.bank.creditcard.dto.response.LoginResponse;

import com.bank.creditcard.service.CurrentUserService;
import com.bank.creditcard.service.RegistrationService;
import com.bank.creditcard.service.LoginService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final RegistrationService registrationService;
    private final LoginService loginService;
    private final CurrentUserService currentUserService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Authentication authentication) {

        return ResponseEntity.ok(
                currentUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(registrationService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        return ResponseEntity.ok(
                loginService.login(
                    request,
                    httpRequest,
                    httpResponse
                )
        );
    }
}
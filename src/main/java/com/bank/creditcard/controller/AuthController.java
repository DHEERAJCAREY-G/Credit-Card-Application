package com.bank.creditcard.controller;

import com.bank.creditcard.dto.request.ForgotPasswordRequest;
import com.bank.creditcard.dto.request.RegisterRequest;
import com.bank.creditcard.dto.request.LoginRequest;
import com.bank.creditcard.dto.request.ResetPasswordRequest;
import com.bank.creditcard.dto.request.UpdateProfileRequest;

import com.bank.creditcard.dto.response.ForgotPasswordResponse;
import com.bank.creditcard.dto.response.LogoutResponse;
import com.bank.creditcard.dto.response.ResetPasswordResponse;
import com.bank.creditcard.dto.response.UserResponse;
import com.bank.creditcard.dto.response.LoginResponse;

import com.bank.creditcard.service.CurrentUserService;
import com.bank.creditcard.service.LogoutService;
import com.bank.creditcard.service.PasswordRecoveryService;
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
    private final LogoutService logoutService;
    private final PasswordRecoveryService passwordRecoveryService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Authentication authentication) {

        return ResponseEntity.ok(
                currentUserService.getCurrentUser(authentication)
        );
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        return ResponseEntity.ok(
                currentUserService.updateProfile(authentication, request)
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(
            Authentication authentication,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        return ResponseEntity.ok(
                logoutService.logout(
                    authentication,
                    httpRequest,
                    httpResponse
                )
        );
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        return ResponseEntity.ok(
                passwordRecoveryService.forgotPassword(request)
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ResetPasswordResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                passwordRecoveryService.resetPassword(
                    request,
                    authentication
                )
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
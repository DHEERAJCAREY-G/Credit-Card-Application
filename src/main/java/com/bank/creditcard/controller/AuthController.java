package com.bank.creditcard.controller;

import com.bank.creditcard.dto.ErrorResponseDTO;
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

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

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
@Tag(name = "Authentication", description = "CSRF token, registration, session login/logout, profile, and password recovery")
public class AuthController {

    private final RegistrationService registrationService;
    private final LoginService loginService;
    private final CurrentUserService currentUserService;
    private final LogoutService logoutService;
    private final PasswordRecoveryService passwordRecoveryService;

    @GetMapping("/me")
    @Operation(
            summary = "Get authenticated customer details",
            description = "Returns the signed-in customer's profile details from the active session."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Customer details retrieved",
                    content = @Content(schema = @Schema(implementation = UserResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<UserResponse> me(
            @Parameter(hidden = true) Authentication authentication) {

        return ResponseEntity.ok(
                currentUserService.getCurrentUser(authentication)
        );
    }

    @PutMapping("/me")
    @Operation(
            summary = "Update authenticated customer profile",
            description = "Persists updates to contact, address, and employment fields for the signed-in customer."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile updated",
                    content = @Content(schema = @Schema(implementation = UserResponse.class))),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<UserResponse> updateProfile(
            @Parameter(hidden = true) Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        return ResponseEntity.ok(
                currentUserService.updateProfile(authentication, request)
        );
    }

    @PostMapping("/logout")
    @Operation(
            summary = "Logout customer",
            description = "Invalidates the authenticated customer's HTTP session and clears the session cookie."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Logout successful",
                    content = @Content(schema = @Schema(implementation = LogoutResponse.class))),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<LogoutResponse> logout(
            @Parameter(hidden = true) Authentication authentication,
            @Parameter(hidden = true) HttpServletRequest httpRequest,
            @Parameter(hidden = true) HttpServletResponse httpResponse) {

        return ResponseEntity.ok(
                logoutService.logout(
                    authentication,
                    httpRequest,
                    httpResponse
                )
        );
    }

    @PostMapping("/forgot-password")
    @Operation(
            summary = "Initiate password recovery",
            description = "Looks up the registered account by email and returns its configured security questions."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Security questions retrieved",
                    content = @Content(schema = @Schema(implementation = ForgotPasswordResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid email format",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "404", description = "Account not found",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        return ResponseEntity.ok(
                passwordRecoveryService.forgotPassword(request)
        );
    }

    @PostMapping("/reset-password")
    @Operation(
            summary = "Reset customer password",
            description = "Verifies either current password credentials or registered security recovery answers and updates the password hash."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Password reset successful",
                    content = @Content(schema = @Schema(implementation = ResetPasswordResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid password reset request",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Invalid credentials or recovery answers",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "403", description = "Cannot reset password for another account",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<ResetPasswordResponse> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            @Parameter(hidden = true) Authentication authentication) {

        return ResponseEntity.ok(
                passwordRecoveryService.resetPassword(
                    request,
                    authentication
                )
        );
    }

    @PostMapping("/register")
    @Operation(
            summary = "Register a new customer",
            description = "Creates a new customer account with BCrypt-hashed password and security questions."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Customer registered",
                    content = @Content(schema = @Schema(implementation = UserResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid registration input",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "409", description = "Email already registered",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(registrationService.register(request));
    }

    @PostMapping("/login")
    @Operation(
            summary = "Authenticate customer",
            description = "Authenticates customer credentials and persists the session security context."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Login successful",
                    content = @Content(schema = @Schema(implementation = LoginResponse.class))),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Invalid email or password",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            @Parameter(hidden = true) HttpServletRequest httpRequest,
            @Parameter(hidden = true) HttpServletResponse httpResponse) {

        return ResponseEntity.ok(
                loginService.login(
                    request,
                    httpRequest,
                    httpResponse
                )
        );
    }
}

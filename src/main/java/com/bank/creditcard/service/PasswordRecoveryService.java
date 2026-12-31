package com.bank.creditcard.service;

import com.bank.creditcard.dto.request.ForgotPasswordRequest;
import com.bank.creditcard.dto.request.ResetPasswordRequest;
import com.bank.creditcard.dto.request.SecurityAnswerRequest;
import com.bank.creditcard.dto.response.ForgotPasswordResponse;
import com.bank.creditcard.dto.response.ResetPasswordResponse;
import com.bank.creditcard.entity.User;
import com.bank.creditcard.enums.SecurityQuestion;
import com.bank.creditcard.exception.AccountNotFoundException;
import com.bank.creditcard.exception.InvalidPasswordResetException;
import com.bank.creditcard.exception.InvalidRecoveryException;
import com.bank.creditcard.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PasswordRecoveryService {

    private static final int BCRYPT_MAX_BYTES = 72;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {

        String email = normalize(request.email());

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new AccountNotFoundException(
                            "No account found with the provided email"));

        List<SecurityQuestion> securityQuestions = user.getSecurityAnswers()
                .keySet()
                .stream()
                .sorted(Comparator.naturalOrder())
                .toList();

        if (securityQuestions.isEmpty()) {
            throw new InvalidPasswordResetException(
                    "Security questions are not configured for this account");
        }

        return new ForgotPasswordResponse(
                "Security questions retrieved",
                user.getEmail(),
                securityQuestions
        );
    }

    @Transactional
    public ResetPasswordResponse resetPassword(
            ResetPasswordRequest request,
            Authentication authentication) {

        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new InvalidPasswordResetException("Passwords do not match");
        }

        if (exceedsBcryptLimit(request.newPassword())) {
            throw new InvalidPasswordResetException(
                    "Password exceeds maximum byte length");
        }

        boolean hasCurrentPassword = request.currentPassword() != null
                && !request.currentPassword().isBlank();
        boolean hasSecurityAnswers = request.securityAnswers() != null
                && !request.securityAnswers().isEmpty();

        if (hasCurrentPassword == hasSecurityAnswers) {
            throw new InvalidPasswordResetException(
                    "Provide either current password or security answers");
        }

        if (hasSecurityAnswers) {
            validateUniqueQuestions(request.securityAnswers());
        }

        String email = resolveTargetEmail(request.email(), authentication);

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            if (hasCurrentPassword) {
                throw new BadCredentialsException("Invalid email or password");
            }
            throw new InvalidRecoveryException(
                    "Invalid email or security answers");
        }

        if (hasCurrentPassword) {
            verifyCurrentPassword(request.currentPassword(), user);
        } else {
            verifySecurityAnswers(request.securityAnswers(), user);
        }

        user.updatePasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.saveAndFlush(user);

        return new ResetPasswordResponse(
                "Password reset successful",
                user.getEmail()
        );
    }

    private String resolveTargetEmail(
            String requestedEmail,
            Authentication authentication) {

        boolean isAuthenticated = authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);

        boolean hasRequestedEmail = requestedEmail != null
                && !requestedEmail.isBlank();

        if (isAuthenticated) {
            String authenticatedEmail = normalize(authentication.getName());
            if (!hasRequestedEmail) {
                return authenticatedEmail;
            }
            String normalizedRequested = normalize(requestedEmail);
            if (!normalizedRequested.equals(authenticatedEmail)) {
                throw new AccessDeniedException(
                        "Cannot reset password for another account");
            }
            return authenticatedEmail;
        }

        if (!hasRequestedEmail) {
            throw new InvalidPasswordResetException("Email is required");
        }

        return normalize(requestedEmail);
    }

    private void validateUniqueQuestions(List<SecurityAnswerRequest> answers) {
        Set<SecurityQuestion> seen = EnumSet.noneOf(SecurityQuestion.class);
        for (SecurityAnswerRequest answer : answers) {
            if (!seen.add(answer.question())) {
                throw new InvalidPasswordResetException(
                        "Select different security questions");
            }
        }
    }

    private void verifyCurrentPassword(String currentPassword, User user) {
        if (exceedsBcryptLimit(currentPassword)
                || !passwordEncoder.matches(
                        currentPassword, user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }
    }

    private void verifySecurityAnswers(
            List<SecurityAnswerRequest> answers,
            User user) {

        if (answers.size() != user.getSecurityAnswers().size()) {
            throw new InvalidPasswordResetException(
                    "All security questions must be answered");
        }

        boolean allMatch = true;
        for (SecurityAnswerRequest answerRequest : answers) {
            String storedHash =
                    user.getSecurityAnswers().get(answerRequest.question());
            String normalizedAnswer = normalize(answerRequest.answer());
            if (storedHash == null
                    || exceedsBcryptLimit(normalizedAnswer)
                    || !passwordEncoder.matches(normalizedAnswer, storedHash)) {
                allMatch = false;
            }
        }

        if (!allMatch) {
            throw new InvalidRecoveryException(
                    "Invalid email or security answers");
        }
    }

    private boolean exceedsBcryptLimit(String value) {
        return value.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES;
    }

    private String normalize(String value) {
        return value.strip().toLowerCase(Locale.ROOT);
    }
}

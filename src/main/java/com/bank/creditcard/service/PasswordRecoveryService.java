package com.bank.creditcard.service;

import com.bank.creditcard.dto.request.ForgotPasswordRequest;
import com.bank.creditcard.dto.response.ForgotPasswordResponse;
import com.bank.creditcard.enums.SecurityQuestion;
import com.bank.creditcard.exception.AccountNotFoundException;
import com.bank.creditcard.exception.InvalidPasswordResetException;
import com.bank.creditcard.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class PasswordRecoveryService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {

        String email = normalize(request.email());

        var user = userRepository.findByEmail(email)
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

    private String normalize(String value) {
        return value.strip().toLowerCase(Locale.ROOT);
    }
}

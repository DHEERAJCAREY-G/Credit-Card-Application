package com.bank.creditcard.service;

import com.bank.creditcard.dto.request.RegisterRequest;
import com.bank.creditcard.dto.request.SecurityAnswerRequest;
import com.bank.creditcard.dto.response.UserResponse;
import com.bank.creditcard.entity.User;
import com.bank.creditcard.enums.SecurityQuestion;
import com.bank.creditcard.exception.DuplicateEmailException;
import com.bank.creditcard.exception.InvalidRegistrationException;
import com.bank.creditcard.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RegistrationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponse register(RegisterRequest request) {

        String email = request.email()
                .strip()
                .toLowerCase(Locale.ROOT);

        if (!request.password().equals(request.confirmPassword())) {
            throw new InvalidRegistrationException(
                    "Passwords do not match");
        }

        validateBcryptLength(request.password());

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(
                    "Unable to register with the provided email");
        }

        Map<SecurityQuestion, String> encodedAnswers =
                new EnumMap<>(SecurityQuestion.class);

        for (SecurityAnswerRequest answer : request.securityAnswers()) {

            if (encodedAnswers.containsKey(answer.question())) {
                throw new InvalidRegistrationException(
                        "Select two different security questions");
            }

            String normalizedAnswer = answer.answer()
                    .strip()
                    .toLowerCase(Locale.ROOT);

            validateBcryptLength(normalizedAnswer);

            encodedAnswers.put(
                    answer.question(),
                    passwordEncoder.encode(normalizedAnswer)
            );
        }

        String mobile = request.mobile() != null && !request.mobile().isBlank()
                ? request.mobile().strip()
                : null;

        User user = new User(
                request.fullName().strip(),
                email,
                passwordEncoder.encode(request.password()),
                mobile,
                encodedAnswers
        );

        User savedUser = userRepository.saveAndFlush(user);

        return UserResponse.from(savedUser);
    }

    private void validateBcryptLength(String value) {

        if (value.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new InvalidRegistrationException(
                    "Password or security answer exceeds maximum byte length");
        }
    }
}
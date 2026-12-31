package com.bank.creditcard.service;

import com.bank.creditcard.dto.request.UpdateProfileRequest;
import com.bank.creditcard.dto.response.UserResponse;
import com.bank.creditcard.entity.User;
import com.bank.creditcard.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Authentication authentication) {
        User user = loadAuthenticatedUser(authentication);
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse updateProfile(
            Authentication authentication,
            UpdateProfileRequest request) {
        User user = loadAuthenticatedUser(authentication);

        user.updateProfile(
                request.fullName().strip(),
                trimToNull(request.mobile()),
                trimToNull(request.houseFlatNumber()),
                trimToNull(request.streetArea()),
                trimToNull(request.city()),
                trimToNull(request.state()),
                trimToNull(request.pinCode()),
                trimToDefault(request.country(), "India"),
                trimToNull(request.employmentStatus()),
                trimToNull(request.employerName()),
                trimToNull(request.jobTitle()),
                request.annualIncome()
        );

        User savedUser = userRepository.saveAndFlush(user);
        return UserResponse.from(savedUser);
    }

    private User loadAuthenticatedUser(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {

            throw new BadCredentialsException("Authentication required");
        }

        String email = authentication.getName()
                .strip()
                .toLowerCase(Locale.ROOT);

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new BadCredentialsException("Authenticated user not found"));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.strip();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String trimToDefault(String value, String fallback) {
        String trimmed = trimToNull(value);
        return trimmed != null ? trimmed : fallback;
    }
}

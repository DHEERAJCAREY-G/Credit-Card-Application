package com.bank.creditcard.service;

import com.bank.creditcard.dto.response.UserResponse;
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

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {

            throw new BadCredentialsException("Authentication required");
        }

        String email = authentication.getName()
                .strip()
                .toLowerCase(Locale.ROOT);

        var user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new BadCredentialsException("Authenticated user not found"));

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail()
        );
    }
}

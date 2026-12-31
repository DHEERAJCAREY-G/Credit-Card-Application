package com.bank.creditcard.service;

import com.bank.creditcard.dto.response.LogoutResponse;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.CookieClearingLogoutHandler;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.stereotype.Service;

@Service
public class LogoutService {

    private final SecurityContextLogoutHandler securityContextLogoutHandler =
            new SecurityContextLogoutHandler();

    private final CookieClearingLogoutHandler cookieClearingLogoutHandler =
            new CookieClearingLogoutHandler("JSESSIONID");

    public LogoutResponse logout(
            Authentication authentication,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        securityContextLogoutHandler.logout(
                httpRequest,
                httpResponse,
                authentication
        );

        cookieClearingLogoutHandler.logout(
                httpRequest,
                httpResponse,
                authentication
        );

        return new LogoutResponse("Logout successful");
    }
}

package com.bank.creditcard.controller;

import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.boot.autoconfigure.condition.ConditionalOnResource;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forwards client-side React Router paths to {@code /index.html} when the built
 * frontend bundle is packaged under {@code classpath:/static/}.
 */
@Hidden
@Controller
@ConditionalOnResource(resources = "classpath:/static/index.html")
public class SpaForwardController {

    @GetMapping({
        "/",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/dashboard",
        "/apply",
        "/apply/success/{id}",
        "/applications/{id}",
        "/cards",
        "/cards/{id}/setup-pin",
        "/profile"
    })
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}

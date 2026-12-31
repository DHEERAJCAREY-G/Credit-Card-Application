package com.bank.creditcard.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record RegisterRequest(

    @NotBlank
    @Size(max = 100)
    String fullName,

    @NotBlank
    @Email
    @Size(max = 254)
    String email,

    @Size(max = 20)
    String mobile,

    @NotBlank
    @Size(min = 12, max = 72)
    String password,

    @NotBlank
    String confirmPassword,

    @NotNull
    @Size(min = 2, max = 2)
    List<@NotNull @Valid SecurityAnswerRequest> securityAnswers

) {}

package com.bank.creditcard.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ResetPasswordRequest(

    @Email
    @Size(max = 254)
    String email,

    @Size(max = 72)
    String currentPassword,

    List<@NotNull @Valid SecurityAnswerRequest> securityAnswers,

    @NotBlank
    @Size(min = 12, max = 72)
    String newPassword,

    @NotBlank
    String confirmPassword

) {}

package com.bank.creditcard.dto.request;

import com.bank.creditcard.enums.SecurityQuestion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SecurityAnswerRequest(

    @NotNull
    SecurityQuestion question,

    @NotBlank
    @Size(max = 72)
    String answer

) {}
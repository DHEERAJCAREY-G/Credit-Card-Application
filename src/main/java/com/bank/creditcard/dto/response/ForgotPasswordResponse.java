package com.bank.creditcard.dto.response;

import com.bank.creditcard.enums.SecurityQuestion;

import java.util.List;

public record ForgotPasswordResponse(

    String message,
    String email,
    List<SecurityQuestion> securityQuestions

) {}

package com.bank.creditcard.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpdateProfileRequest(

    @NotBlank
    @Size(max = 100)
    String fullName,

    @Size(max = 20)
    String mobile,

    @Size(max = 150)
    String houseFlatNumber,

    @Size(max = 150)
    String streetArea,

    @Size(max = 100)
    String city,

    @Size(max = 100)
    String state,

    @Size(max = 10)
    String pinCode,

    @Size(max = 100)
    String country,

    @Size(max = 50)
    String employmentStatus,

    @Size(max = 150)
    String employerName,

    @Size(max = 100)
    String jobTitle,

    @DecimalMin(value = "0.00", inclusive = true)
    @Digits(integer = 13, fraction = 2)
    BigDecimal annualIncome

) {}

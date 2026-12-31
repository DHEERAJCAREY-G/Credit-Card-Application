package com.bank.creditcard.dto.response;

import com.bank.creditcard.entity.User;

import java.math.BigDecimal;

public record UserResponse(

    Long id,
    String fullName,
    String email,
    String mobile,
    String houseFlatNumber,
    String streetArea,
    String city,
    String state,
    String pinCode,
    String country,
    String employmentStatus,
    String employerName,
    String jobTitle,
    BigDecimal annualIncome,
    String memberSince

) {
    public UserResponse(Long id, String fullName, String email) {
        this(id, fullName, email, null, null, null, null, null, null, "India", null, null, null, null, null);
    }

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobile(),
                user.getHouseFlatNumber(),
                user.getStreetArea(),
                user.getCity(),
                user.getState(),
                user.getPinCode(),
                user.getCountry() != null ? user.getCountry() : "India",
                user.getEmploymentStatus(),
                user.getEmployerName(),
                user.getJobTitle(),
                user.getAnnualIncome(),
                user.getMemberSince()
        );
    }
}

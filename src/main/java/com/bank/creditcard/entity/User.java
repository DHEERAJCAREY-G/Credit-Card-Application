package com.bank.creditcard.entity;

import com.bank.creditcard.enums.SecurityQuestion;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    private static final DateTimeFormatter MEMBER_SINCE_FORMATTER =
            DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH)
                    .withZone(ZoneId.of("Asia/Kolkata"));

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(nullable = false, length = 255)
    private String passwordHash;

    @Column(length = 20)
    private String mobile;

    @Column(length = 150)
    private String houseFlatNumber;

    @Column(length = 150)
    private String streetArea;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 10)
    private String pinCode;

    @Column(length = 100)
    private String country;

    @Column(length = 50)
    private String employmentStatus;

    @Column(length = 150)
    private String employerName;

    @Column(length = 100)
    private String jobTitle;

    @Column(precision = 15, scale = 2)
    private BigDecimal annualIncome;

    @Column(length = 30)
    private String memberSince;

    @ElementCollection
    @CollectionTable(
        name = "user_security_answers",
        joinColumns = @JoinColumn(name = "user_id")
    )
    @MapKeyEnumerated(EnumType.STRING)
    @MapKeyColumn(name = "question")
    @Column(name = "answer_hash", nullable = false, length = 255)
    private Map<SecurityQuestion, String> securityAnswers =
            new HashMap<>();

    public User(
            String fullName,
            String email,
            String passwordHash,
            Map<SecurityQuestion, String> securityAnswers) {
        this(fullName, email, passwordHash, null, securityAnswers);
    }

    public User(
            String fullName,
            String email,
            String passwordHash,
            String mobile,
            Map<SecurityQuestion, String> securityAnswers) {

        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.mobile = mobile;
        this.country = "India";
        this.memberSince = MEMBER_SINCE_FORMATTER.format(Instant.now());
        this.securityAnswers.putAll(securityAnswers);
    }

    public void updatePasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public void updateProfile(
            String fullName,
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
            BigDecimal annualIncome) {
        this.fullName = fullName;
        this.mobile = mobile;
        this.houseFlatNumber = houseFlatNumber;
        this.streetArea = streetArea;
        this.city = city;
        this.state = state;
        this.pinCode = pinCode;
        this.country = country;
        this.employmentStatus = employmentStatus;
        this.employerName = employerName;
        this.jobTitle = jobTitle;
        this.annualIncome = annualIncome;
        if (this.memberSince == null || this.memberSince.isBlank()) {
            this.memberSince = MEMBER_SINCE_FORMATTER.format(Instant.now());
        }
    }
}

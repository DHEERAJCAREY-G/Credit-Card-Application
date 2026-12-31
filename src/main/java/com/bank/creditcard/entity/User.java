package com.bank.creditcard.entity;

import com.bank.creditcard.enums.SecurityQuestion;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @Column(nullable = false, length = 255)
    private String passwordHash;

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

        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.securityAnswers.putAll(securityAnswers);
    }

    public void updatePasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
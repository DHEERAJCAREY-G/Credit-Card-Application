package com.bank.creditcard.dto;

import com.bank.creditcard.enums.DocumentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Request payload for submitting a new credit card application.
 *
 * <p>Credit scores are intentionally excluded from this DTO because scores must
 * be calculated or fetched on the backend, never trusted from the client.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationRequestDTO {

	@NotBlank(message = "Full name is required")
	@Size(max = 150, message = "Full name must not exceed 150 characters")
	private String fullName;

	@NotBlank(message = "Email is required")
	@Email(message = "Invalid email format")
	@Size(max = 150, message = "Email must not exceed 150 characters")
	private String email;

	@NotBlank(message = "Phone number is required")
	@Pattern(regexp = "^[0-9]{10,15}$", message = "Phone number must contain 10 to 15 digits")
	private String phoneNumber;

	@NotNull(message = "Date of birth is required")
	@Past(message = "Date of birth must be in the past")
	private LocalDate dateOfBirth;

	@NotBlank(message = "Address is required")
	@Size(max = 500, message = "Address must not exceed 500 characters")
	private String address;

	@NotBlank(message = "Employment type is required")
	@Size(max = 50, message = "Employment type must not exceed 50 characters")
	private String employmentType;

	@Size(max = 150, message = "Employer name must not exceed 150 characters")
	private String employerName;

	@NotNull(message = "Annual salary is required")
	@DecimalMin(value = "0.00", inclusive = true, message = "Annual salary must be non-negative")
	@Digits(integer = 13, fraction = 2, message = "Annual salary must have at most 13 integer digits and 2 decimal places")
	private BigDecimal annualSalary;

	@NotNull(message = "Existing card count is required")
	@Min(value = 0, message = "Existing card count must be non-negative")
	private Integer existingCardCount;

	@NotNull(message = "Document type is required")
	private DocumentType documentType;

	@NotBlank(message = "Document number is required")
	@Size(min = 4, max = 50, message = "Document number must be between 4 and 50 characters")
	@Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Document number may contain only letters, digits, and hyphens")
	private String documentNumber;
}

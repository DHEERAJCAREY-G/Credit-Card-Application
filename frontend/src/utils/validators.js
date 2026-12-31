/**
 * Reusable pure validation helpers for auth, profile, dynamic multi-step
 * credit card applications, and first-time PIN setup.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_DIGIT_PATTERN = /\D/g

export function validateEmail(email = '') {
  const trimmed = email.trim()
  if (!trimmed) return 'Email address is required.'
  if (!EMAIL_PATTERN.test(trimmed)) return 'Enter a valid email address.'
  return ''
}

export function validateFullName(name = '') {
  const trimmed = name.trim()
  if (!trimmed) return 'Full name is required.'
  if (trimmed.length < 2) return 'Enter at least 2 characters.'
  return ''
}

export function validateMobile(mobile = '') {
  const trimmed = mobile.trim()
  if (!trimmed) return 'Mobile number is required.'
  const digits = trimmed.replace(PHONE_DIGIT_PATTERN, '')
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid mobile number (10–15 digits).'
  }
  return ''
}

export function getPasswordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }

  const score = Object.values(checks).filter(Boolean).length

  if (score <= 1) return { score, label: 'Weak', tone: 'weak', checks }
  if (score === 2) return { score, label: 'Fair', tone: 'fair', checks }
  if (score === 3) return { score, label: 'Good', tone: 'good', checks }
  return { score, label: 'Strong', tone: 'strong', checks }
}

export function validateStrongPassword(password = '') {
  if (!password) return 'Password is required.'
  const { checks } = getPasswordStrength(password)
  if (!checks.length) return 'Password must be at least 8 characters long.'
  if (!checks.uppercase || !checks.number || !checks.special) {
    return 'Include an uppercase letter, a number, and a special character.'
  }
  return ''
}

export function validateLoginPassword(password = '') {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  return ''
}

export function validateConfirmPassword(password = '', confirmPassword = '') {
  if (!confirmPassword) return 'Please confirm your password.'
  if (password !== confirmPassword) return 'Passwords do not match.'
  return ''
}

export function validateProfileForm(values) {
  const errors = {}

  const nameErr = validateFullName(values.fullName)
  if (nameErr) errors.fullName = nameErr

  const emailErr = validateEmail(values.email)
  if (emailErr) errors.email = emailErr

  const mobileErr = validateMobile(values.mobile)
  if (mobileErr) errors.mobile = mobileErr

  if (!values.addressLine?.trim()) errors.addressLine = 'Street address is required.'
  if (!values.city?.trim()) errors.city = 'City is required.'
  if (!values.state?.trim()) errors.state = 'State or province is required.'
  if (!values.postalCode?.trim()) errors.postalCode = 'Postal code is required.'
  if (!values.employmentStatus) errors.employmentStatus = 'Select your employment status.'
  if (!values.employerName?.trim()) errors.employerName = 'Employer or company name is required.'
  if (values.annualIncome === '' || Number(values.annualIncome) < 0) {
    errors.annualIncome = 'Enter a valid non-negative annual income.'
  }

  return errors
}

function validateNonNegative(value, fieldLabel, required = true) {
  if (value === '' || value === null || value === undefined) {
    return required ? `${fieldLabel} is required.` : ''
  }
  const num = Number(value)
  if (Number.isNaN(num) || num < 0) {
    return `Enter a valid non-negative ${fieldLabel.toLowerCase()}.`
  }
  return ''
}

/**
 * Conditional step-scoped validation for the dynamic credit card application.
 * Validates ONLY the visible fields for the active employment type.
 */
export function validateApplicationStep(step, values) {
  const errors = {}

  if (step === 1) {
    const nameErr = validateFullName(values.fullName)
    if (nameErr) errors.fullName = nameErr

    if (!values.dateOfBirth) {
      errors.dateOfBirth = 'Date of birth is required.'
    } else {
      const dob = new Date(values.dateOfBirth)
      const today = new Date()
      if (Number.isNaN(dob.getTime())) {
        errors.dateOfBirth = 'Enter a valid date of birth.'
      } else {
        let age = today.getFullYear() - dob.getFullYear()
        const monthDiff = today.getMonth() - dob.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age -= 1
        }
        if (age < 18) errors.dateOfBirth = 'Applicants must be at least 18 years old.'
        else if (age > 120) errors.dateOfBirth = 'Enter a valid date of birth.'
      }
    }

    const emailErr = validateEmail(values.email)
    if (emailErr) errors.email = emailErr

    const mobileErr = validateMobile(values.mobile)
    if (mobileErr) errors.mobile = mobileErr

    if (!values.address?.trim()) errors.address = 'Street address is required.'
    if (!values.city?.trim()) errors.city = 'City is required.'
    if (!values.state?.trim()) errors.state = 'State or province is required.'
    if (!values.postalCode?.trim()) errors.postalCode = 'Postal code is required.'
  }

  if (step === 2) {
    const type = values.employmentType
    if (!type) {
      errors.employmentType = 'Select your employment type.'
      return errors
    }

    if (type === 'student') {
      if (!values.collegeName?.trim()) errors.collegeName = 'College or university name is required.'
      if (!values.courseDegree?.trim()) errors.courseDegree = 'Course or degree is required.'
      if (!values.currentYearOfStudy) errors.currentYearOfStudy = 'Select your current year of study.'

      if (!values.expectedGraduationYear) {
        errors.expectedGraduationYear = 'Expected graduation year is required.'
      } else {
        const year = Number(values.expectedGraduationYear)
        const currentYear = new Date().getFullYear()
        if (!Number.isInteger(year) || year < currentYear || year > currentYear + 10) {
          errors.expectedGraduationYear = `Enter a valid year (${currentYear}–${currentYear + 10}).`
        }
      }
    } else if (type === 'salaried') {
      if (!values.companyName?.trim()) errors.companyName = 'Company name is required.'
      if (!values.jobTitle?.trim()) errors.jobTitle = 'Job title is required.'
      if (!values.employmentStartDate) errors.employmentStartDate = 'Employment start date is required.'

      const salaryErr = validateNonNegative(values.annualSalary, 'Annual salary', true)
      if (salaryErr) errors.annualSalary = salaryErr
      else if (Number(values.annualSalary) <= 0) {
        errors.annualSalary = 'Enter an annual salary greater than 0.'
      }

      const expErr = validateNonNegative(values.workExperience, 'Work experience', true)
      if (expErr) errors.workExperience = expErr

      if (!values.salaryPaymentFrequency) {
        errors.salaryPaymentFrequency = 'Select salary payment frequency.'
      }
    } else if (type === 'self-employed') {
      if (!values.businessName?.trim()) errors.businessName = 'Business name is required.'
      if (!values.businessType) errors.businessType = 'Select your business type.'
      if (!values.businessRegistrationStatus) {
        errors.businessRegistrationStatus = 'Select business registration status.'
      }

      const yearsErr = validateNonNegative(values.yearsInBusiness, 'Years in business', true)
      if (yearsErr) errors.yearsInBusiness = yearsErr

      const bizIncomeErr = validateNonNegative(
        values.annualBusinessIncome,
        'Annual business income',
        true,
      )
      if (bizIncomeErr) errors.annualBusinessIncome = bizIncomeErr
      else if (Number(values.annualBusinessIncome) <= 0) {
        errors.annualBusinessIncome = 'Enter annual business income greater than 0.'
      }
    } else if (type === 'unemployed') {
      if (!values.currentOccupationStatus) {
        errors.currentOccupationStatus = 'Select your current occupation status.'
      }
      if (!values.otherIncomeSources?.trim() && !values.financialSupportInfo?.trim()) {
        errors.otherIncomeSources =
          'Describe any other income source or enter financial support details below.'
      }
    }
  }

  if (step === 3) {
    const type = values.employmentType

    if (type === 'student') {
      const partErr = validateNonNegative(values.partTimeIncome, 'Part-time income', false)
      if (partErr) errors.partTimeIncome = partErr
      const otherErr = validateNonNegative(values.otherIncomeAmount, 'Other income', false)
      if (otherErr) errors.otherIncomeAmount = otherErr
      const supErr = validateNonNegative(values.financialSupportAmount, 'Financial support', false)
      if (supErr) errors.financialSupportAmount = supErr
    } else if (type === 'salaried') {
      const mErr = validateNonNegative(values.monthlySalary, 'Monthly salary', true)
      if (mErr) errors.monthlySalary = mErr
      const aErr = validateNonNegative(values.annualSalary, 'Annual salary', true)
      if (aErr) errors.annualSalary = aErr
      const obErr = validateNonNegative(values.existingObligations, 'Existing obligations', true)
      if (obErr) errors.existingObligations = obErr
    } else if (type === 'self-employed') {
      const mErr = validateNonNegative(values.monthlyBusinessIncome, 'Monthly business income', true)
      if (mErr) errors.monthlyBusinessIncome = mErr
      const aErr = validateNonNegative(values.annualBusinessIncome, 'Annual business income', true)
      if (aErr) errors.annualBusinessIncome = aErr
      const obErr = validateNonNegative(values.existingObligations, 'Existing obligations', true)
      if (obErr) errors.existingObligations = obErr
    } else if (type === 'unemployed') {
      const otherErr = validateNonNegative(values.otherIncomeAmount, 'Other income', false)
      if (otherErr) errors.otherIncomeAmount = otherErr
      const supErr = validateNonNegative(values.financialSupportAmount, 'Financial support', false)
      if (supErr) errors.financialSupportAmount = supErr
      const obErr = validateNonNegative(values.existingObligations, 'Existing obligations', true)
      if (obErr) errors.existingObligations = obErr
    }

    if (values.existingCardsCount === '' || values.existingCardsCount === null) {
      errors.existingCardsCount = 'Enter the number of existing credit cards (0 if none).'
    } else if (
      Number.isNaN(Number(values.existingCardsCount)) ||
      Number(values.existingCardsCount) < 0 ||
      !Number.isInteger(Number(values.existingCardsCount))
    ) {
      errors.existingCardsCount = 'Enter a whole number (0 or greater).'
    }
  }

  if (step === 4 && !values.confirmed) {
    errors.confirmed = 'Please confirm that the entered details are accurate before submitting.'
  }

  return errors
}

export function validateCompleteApplication(values) {
  return {
    ...validateApplicationStep(1, values),
    ...validateApplicationStep(2, values),
    ...validateApplicationStep(3, values),
    ...validateApplicationStep(4, values),
  }
}

/**
 * Validates a 4-digit card PIN (never logged or persisted).
 */
export function validatePin(pin = '') {
  if (!pin) return 'Enter a 4-digit PIN.'
  if (!/^\d{4}$/.test(pin)) return 'PIN must contain exactly 4 numeric digits.'
  if (/^(\d)\1{3}$/.test(pin)) return 'Avoid using four identical digits (e.g. 0000).'
  return ''
}

export function validateConfirmPin(pin = '', confirmPin = '') {
  if (!confirmPin) return 'Please confirm your 4-digit PIN.'
  if (pin !== confirmPin) return 'PIN entries do not match.'
  return ''
}

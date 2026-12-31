/**
 * Pure validation helpers for Indian-localized auth, profile, dynamic credit card
 * applications, and first-time PIN setup. Clear, simple customer-friendly copy.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const INDIAN_MOBILE_PATTERN = /^(?:\+91[\s-]?|91[\s-]?|0)?([6-9]\d{9})$/
const INDIAN_PIN_CODE_PATTERN = /^[1-9]\d{5}$/

export function validateEmail(email = '') {
  const trimmed = email.trim()
  if (!trimmed) return 'Please enter your email address.'
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address (for example, name@example.com).'
  }
  return ''
}

export function validateFullName(name = '') {
  const trimmed = name.trim()
  if (!trimmed) return 'Please enter your full name.'
  if (trimmed.length < 2) return 'Your name should be at least 2 characters long.'
  return ''
}

/**
 * Validates Indian 10-digit mobile numbers (starting with 6, 7, 8, or 9).
 * Accepts optional +91, 91, or leading 0 prefix.
 */
export function validateMobile(mobile = '') {
  const trimmed = mobile.trim()
  if (!trimmed) return 'Please enter your mobile number.'
  const compact = trimmed.replace(/[\s()-]/g, '')
  if (!INDIAN_MOBILE_PATTERN.test(compact)) {
    return 'Enter a valid 10-digit Indian mobile number (for example, +91 98765 43210).'
  }
  return ''
}

/**
 * Validates Indian 6-digit postal PIN codes.
 */
export function validateIndianPinCode(pinCode = '') {
  const trimmed = String(pinCode).trim()
  if (!trimmed) return 'Please enter your 6-digit PIN code.'
  if (!INDIAN_PIN_CODE_PATTERN.test(trimmed)) {
    return 'Enter a valid 6-digit Indian PIN code (for example, 560038).'
  }
  return ''
}

export function getPasswordStrength(password = '') {
  const checks = {
    length: password.length >= 12 && password.length <= 72,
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
  if (!password) return 'Please create a password.'
  if (password.length < 12) return 'Use at least 12 characters for your password.'
  if (password.length > 72) return 'Password must not exceed 72 characters.'
  const { checks } = getPasswordStrength(password)
  if (!checks.uppercase || !checks.number || !checks.special) {
    return 'Include an uppercase letter, a number, and a symbol (like @ or #).'
  }
  return ''
}

export function validateLoginPassword(password = '') {
  if (!password) return 'Please enter your password.'
  if (password.length > 72) return 'Password must not exceed 72 characters.'
  return ''
}

export function validateConfirmPassword(password = '', confirmPassword = '') {
  if (!confirmPassword) return 'Please type your password again to confirm.'
  if (password !== confirmPassword) return 'Both passwords must match.'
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

  if (!values.houseFlatNumber?.trim()) {
    errors.houseFlatNumber = 'Please enter your house or flat number.'
  }
  if (!values.streetArea?.trim()) {
    errors.streetArea = 'Please enter your street or area name.'
  }
  if (!values.city?.trim()) {
    errors.city = 'Please enter your city.'
  }
  if (!values.state?.trim()) {
    errors.state = 'Please select your state.'
  }
  const pinErr = validateIndianPinCode(values.pinCode)
  if (pinErr) errors.pinCode = pinErr

  if (!values.employmentStatus) {
    errors.employmentStatus = 'Please tell us what you do.'
  }
  if (!values.employerName?.trim()) {
    errors.employerName = 'Please enter your company, college, or business name.'
  }
  if (values.annualIncome === '' || Number(values.annualIncome) < 0) {
    errors.annualIncome = 'Please enter a valid yearly income (0 or more).'
  }

  return errors
}

function validateNonNegative(value, fieldLabel, required = true) {
  if (value === '' || value === null || value === undefined) {
    return required ? `Please enter your ${fieldLabel.toLowerCase()}.` : ''
  }
  const num = Number(value)
  if (Number.isNaN(num) || num < 0) {
    return `Enter a valid amount for ${fieldLabel.toLowerCase()} (0 or more).`
  }
  return ''
}

/**
 * Conditional step-scoped validation for the dynamic credit card application.
 * Validates only the visible fields for the active employment type.
 */
export function validateApplicationStep(step, values) {
  const errors = {}

  if (step === 1) {
    const nameErr = validateFullName(values.fullName)
    if (nameErr) errors.fullName = nameErr

    if (!values.dateOfBirth) {
      errors.dateOfBirth = 'Please select your date of birth.'
    } else {
      const dob = new Date(values.dateOfBirth)
      const today = new Date()
      if (Number.isNaN(dob.getTime())) {
        errors.dateOfBirth = 'Please enter a valid date of birth.'
      } else {
        let age = today.getFullYear() - dob.getFullYear()
        const monthDiff = today.getMonth() - dob.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age -= 1
        }
        if (age < 18) errors.dateOfBirth = 'You must be at least 18 years old to apply.'
        else if (age > 120) errors.dateOfBirth = 'Please enter a valid date of birth.'
      }
    }

    const emailErr = validateEmail(values.email)
    if (emailErr) errors.email = emailErr

    const mobileErr = validateMobile(values.mobile)
    if (mobileErr) errors.mobile = mobileErr

    if (!values.houseFlatNumber?.trim()) {
      errors.houseFlatNumber = 'Please enter your house or flat number.'
    }
    if (!values.streetArea?.trim()) {
      errors.streetArea = 'Please enter your street or area name.'
    }
    if (!values.city?.trim()) errors.city = 'Please enter your city.'
    if (!values.state?.trim()) errors.state = 'Please select your state.'

    const pinErr = validateIndianPinCode(values.pinCode)
    if (pinErr) errors.pinCode = pinErr

    if (!values.documentType) {
      errors.documentType = 'Please select an identity document type.'
    }
    const docNumErr = validateDocumentNumber(values.documentNumber)
    if (docNumErr) errors.documentNumber = docNumErr
  }

  if (step === 2) {
    const type = values.employmentType
    if (!type) {
      errors.employmentType = 'Please select what you do.'
      return errors
    }

    if (type === 'student') {
      if (!values.collegeName?.trim()) errors.collegeName = 'Please enter your college or university name.'
      if (!values.courseDegree?.trim()) errors.courseDegree = 'Please enter your course or degree.'
      if (!values.currentYearOfStudy) errors.currentYearOfStudy = 'Please select your current year.'

      if (!values.expectedGraduationYear) {
        errors.expectedGraduationYear = 'Please enter your expected graduation year.'
      } else {
        const year = Number(values.expectedGraduationYear)
        const currentYear = new Date().getFullYear()
        if (!Number.isInteger(year) || year < currentYear || year > currentYear + 10) {
          errors.expectedGraduationYear = `Enter a year between ${currentYear} and ${currentYear + 10}.`
        }
      }
    } else if (type === 'salaried') {
      if (!values.companyName?.trim()) errors.companyName = 'Please enter your company name.'
      if (!values.jobTitle?.trim()) errors.jobTitle = 'Please enter your job title.'
      if (!values.employmentStartDate) errors.employmentStartDate = 'Please select when you started working here.'

      const salaryErr = validateNonNegative(values.annualSalary, 'yearly salary', true)
      if (salaryErr) errors.annualSalary = salaryErr
      else if (Number(values.annualSalary) <= 0) {
        errors.annualSalary = 'Your yearly salary should be more than ₹0.'
      }

      const expErr = validateNonNegative(values.workExperience, 'years of experience', true)
      if (expErr) errors.workExperience = expErr

      if (!values.salaryPaymentFrequency) {
        errors.salaryPaymentFrequency = 'Please select how often you get paid.'
      }
    } else if (type === 'self-employed') {
      if (!values.businessName?.trim()) errors.businessName = 'Please enter your business name.'
      if (!values.businessType) errors.businessType = 'Please select your business type.'
      if (!values.businessRegistrationStatus) {
        errors.businessRegistrationStatus = 'Please select if your business is registered.'
      }

      const yearsErr = validateNonNegative(values.yearsInBusiness, 'years in business', true)
      if (yearsErr) errors.yearsInBusiness = yearsErr

      const bizIncomeErr = validateNonNegative(
        values.annualBusinessIncome,
        'yearly business income',
        true,
      )
      if (bizIncomeErr) errors.annualBusinessIncome = bizIncomeErr
      else if (Number(values.annualBusinessIncome) <= 0) {
        errors.annualBusinessIncome = 'Your yearly business income should be more than ₹0.'
      }
    } else if (type === 'unemployed') {
      if (!values.currentOccupationStatus) {
        errors.currentOccupationStatus = 'Please select your current status.'
      }
      if (!values.otherIncomeSources?.trim() && !values.financialSupportInfo?.trim()) {
        errors.otherIncomeSources =
          'Please share any other income source or financial support details below.'
      }
    }
  }

  if (step === 3) {
    const type = values.employmentType

    if (type === 'student') {
      const partErr = validateNonNegative(values.partTimeIncome, 'part-time income', false)
      if (partErr) errors.partTimeIncome = partErr
      const otherErr = validateNonNegative(values.otherIncomeAmount, 'other income', false)
      if (otherErr) errors.otherIncomeAmount = otherErr
      const supErr = validateNonNegative(values.financialSupportAmount, 'financial support', false)
      if (supErr) errors.financialSupportAmount = supErr
    } else if (type === 'salaried') {
      const mErr = validateNonNegative(values.monthlySalary, 'monthly salary', true)
      if (mErr) errors.monthlySalary = mErr
      const aErr = validateNonNegative(values.annualSalary, 'yearly salary', true)
      if (aErr) errors.annualSalary = aErr
      const obErr = validateNonNegative(values.existingObligations, 'existing monthly payments', true)
      if (obErr) errors.existingObligations = obErr
    } else if (type === 'self-employed') {
      const mErr = validateNonNegative(values.monthlyBusinessIncome, 'monthly business income', true)
      if (mErr) errors.monthlyBusinessIncome = mErr
      const aErr = validateNonNegative(values.annualBusinessIncome, 'yearly business income', true)
      if (aErr) errors.annualBusinessIncome = aErr
      const obErr = validateNonNegative(values.existingObligations, 'existing monthly payments', true)
      if (obErr) errors.existingObligations = obErr
    } else if (type === 'unemployed') {
      const otherErr = validateNonNegative(values.otherIncomeAmount, 'other income', false)
      if (otherErr) errors.otherIncomeAmount = otherErr
      const supErr = validateNonNegative(values.financialSupportAmount, 'financial support', false)
      if (supErr) errors.financialSupportAmount = supErr
      const obErr = validateNonNegative(values.existingObligations, 'existing monthly payments', true)
      if (obErr) errors.existingObligations = obErr
    }

    if (values.existingCardsCount === '' || values.existingCardsCount === null) {
      errors.existingCardsCount = 'Please enter how many credit cards you already have (0 if none).'
    } else if (
      Number.isNaN(Number(values.existingCardsCount)) ||
      Number(values.existingCardsCount) < 0 ||
      !Number.isInteger(Number(values.existingCardsCount))
    ) {
      errors.existingCardsCount = 'Please enter a whole number (0 or more).'
    }
  }

  if (step === 4 && !values.confirmed) {
    errors.confirmed = 'Please tick the box to confirm your details are correct.'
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

export function validateDocumentNumber(documentNumber = '') {
  const trimmed = String(documentNumber).trim()
  if (!trimmed) return 'Please enter your identity document number.'
  if (trimmed.length < 4 || trimmed.length > 50) {
    return 'Document number must be between 4 and 50 characters.'
  }
  if (!/^[A-Za-z0-9-]+$/.test(trimmed)) {
    return 'Document number may contain only letters, digits, and hyphens.'
  }
  return ''
}

export function validateCardNumber(cardNumber = '') {
  const digits = String(cardNumber).replace(/\s+/g, '')
  if (!digits) return 'Please enter your 16-digit card number.'
  if (!/^\d{16}$/.test(digits)) return 'Card number must be exactly 16 digits.'
  return ''
}

export function validateTemporaryPin(pin = '') {
  if (!pin) return 'Please enter your 4-digit temporary PIN.'
  if (!/^\d{4}$/.test(pin)) return 'Temporary PIN must be exactly 4 digits.'
  return ''
}

/**
 * Validates a 4-digit card PIN (never logged or persisted).
 */
export function validatePin(pin = '') {
  if (!pin) return 'Please enter a 4-digit PIN.'
  if (!/^\d{4}$/.test(pin)) return 'Your PIN must be exactly 4 digits.'
  if (/^(\d)\1{3}$/.test(pin)) return 'Please avoid using the same digit four times (like 0000).'
  return ''
}

export function validateConfirmPin(pin = '', confirmPin = '') {
  if (!confirmPin) return 'Please re-enter your 4-digit PIN to confirm.'
  if (pin !== confirmPin) return 'Both PIN numbers must match.'
  return ''
}

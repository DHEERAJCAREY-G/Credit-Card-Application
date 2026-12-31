/**
 * Reusable pure validation helpers for auth and profile forms.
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

  if (!values.addressLine?.trim()) {
    errors.addressLine = 'Street address is required.'
  }
  if (!values.city?.trim()) {
    errors.city = 'City is required.'
  }
  if (!values.state?.trim()) {
    errors.state = 'State or province is required.'
  }
  if (!values.postalCode?.trim()) {
    errors.postalCode = 'Postal code is required.'
  }
  if (!values.employmentStatus) {
    errors.employmentStatus = 'Select your employment status.'
  }
  if (!values.employerName?.trim()) {
    errors.employerName = 'Employer or company name is required.'
  }
  if (values.annualIncome === '' || Number(values.annualIncome) < 0) {
    errors.annualIncome = 'Enter a valid non-negative annual income.'
  }

  return errors
}

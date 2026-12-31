import { formatCurrency, formatIndianDate } from './formatters.js'

/**
 * Single source of truth for Indian-localized employment types, financial options,
 * income calculation, and filtered summary row generation.
 */

export const DYNAMIC_EMPLOYMENT_TYPES = [
  { value: 'student', label: 'Student' },
  { value: 'salaried', label: 'Salaried Employee' },
  { value: 'self-employed', label: 'Self-Employed / Business Owner' },
  { value: 'unemployed', label: 'Currently Not Working' },
]

export const STUDY_YEAR_OPTIONS = [
  { value: '1st Year', label: '1st Year' },
  { value: '2nd Year', label: '2nd Year' },
  { value: '3rd Year', label: '3rd Year' },
  { value: '4th Year', label: '4th Year' },
  { value: 'Postgraduate', label: 'Postgraduate / Master’s' },
  { value: 'Doctorate', label: 'Doctorate / PhD' },
]

export const PAYMENT_FREQUENCY_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'bi-weekly', label: 'Every two weeks' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'semi-monthly', label: 'Twice a month' },
]

export const BUSINESS_TYPE_OPTIONS = [
  { value: 'sole-proprietorship', label: 'Sole Proprietorship' },
  { value: 'llp', label: 'LLP (Limited Liability Partnership)' },
  { value: 'partnership', label: 'Partnership Firm' },
  { value: 'private-limited', label: 'Private Limited Company' },
  { value: 'freelance', label: 'Freelance / Consulting' },
]

export const BUSINESS_REGISTRATION_OPTIONS = [
  { value: 'registered', label: 'Registered (GST / Udyam / MCA)' },
  { value: 'pending', label: 'Registration in progress' },
  { value: 'unregistered', label: 'Not registered / Independent' },
]

export const OCCUPATION_STATUS_OPTIONS = [
  { value: 'job-seeking', label: 'Looking for a job' },
  { value: 'career-break', label: 'Taking a career break' },
  { value: 'homemaker', label: 'Homemaker / Caregiver' },
  { value: 'retired', label: 'Retired' },
  { value: 'other', label: 'Other' },
]

function toNonNegativeNumber(value) {
  if (value === '' || value === null || value === undefined) return 0
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

function getOptionLabel(options, value) {
  if (!value) return ''
  return options.find((opt) => opt.value === value)?.label || value
}

/**
 * Computes effective yearly income across ALL employment types without ever
 * assuming students or non-working applicants have zero income.
 */
export function computeEffectiveAnnualIncome(values = {}) {
  const type = values.employmentType

  if (type === 'salaried') {
    const annual = toNonNegativeNumber(values.annualSalary)
    const monthly = toNonNegativeNumber(values.monthlySalary)
    return annual > 0 ? annual : monthly * 12
  }

  if (type === 'self-employed') {
    const annual = toNonNegativeNumber(values.annualBusinessIncome)
    const monthly = toNonNegativeNumber(values.monthlyBusinessIncome)
    return annual > 0 ? annual : monthly * 12
  }

  if (type === 'student') {
    const partTimeAnnual = toNonNegativeNumber(values.partTimeIncome) * 12
    const otherAnnual = toNonNegativeNumber(values.otherIncomeAmount) * 12
    const supportAnnual = toNonNegativeNumber(values.financialSupportAmount) * 12
    return partTimeAnnual + otherAnnual + supportAnnual
  }

  if (type === 'unemployed') {
    const otherAnnual = toNonNegativeNumber(values.otherIncomeAmount) * 12
    const supportAnnual = toNonNegativeNumber(values.financialSupportAmount) * 12
    return otherAnnual + supportAnnual
  }

  return toNonNegativeNumber(values.annualSalary)
}

export function formatFullIndianAddress(values = {}) {
  const parts = [
    values.houseFlatNumber?.trim(),
    values.streetArea?.trim(),
    values.city?.trim(),
    values.state?.trim(),
    values.pinCode ? `PIN ${String(values.pinCode).trim()}` : '',
    values.country?.trim() || 'India',
  ]
  return parts.filter(Boolean).join(', ')
}

export function getEmploymentSummaryRows(values = {}) {
  const type = values.employmentType
  const rows = [
    { label: 'What you do', value: getOptionLabel(DYNAMIC_EMPLOYMENT_TYPES, type) },
  ]

  if (type === 'student') {
    rows.push(
      { label: 'College / University', value: values.collegeName?.trim() },
      { label: 'Course / Degree', value: values.courseDegree?.trim() },
      { label: 'Current year', value: getOptionLabel(STUDY_YEAR_OPTIONS, values.currentYearOfStudy) },
      { label: 'Expected finish year', value: values.expectedGraduationYear ? String(values.expectedGraduationYear) : '' },
      { label: 'Income source', value: values.studentIncomeSource?.trim() },
    )
  } else if (type === 'salaried') {
    rows.push(
      { label: 'Company name', value: values.companyName?.trim() },
      { label: 'Job title', value: values.jobTitle?.trim() },
      { label: 'Start date', value: values.employmentStartDate ? formatIndianDate(values.employmentStartDate) : '' },
      {
        label: 'Your yearly salary',
        value: values.annualSalary !== '' && values.annualSalary !== undefined
          ? formatCurrency(toNonNegativeNumber(values.annualSalary))
          : '',
      },
      {
        label: 'Work experience',
        value: values.workExperience !== '' && values.workExperience !== undefined
          ? `${values.workExperience} years`
          : '',
      },
      {
        label: 'How often you get paid',
        value: getOptionLabel(PAYMENT_FREQUENCY_OPTIONS, values.salaryPaymentFrequency),
      },
    )
  } else if (type === 'self-employed') {
    rows.push(
      { label: 'Business name', value: values.businessName?.trim() },
      { label: 'Business type', value: getOptionLabel(BUSINESS_TYPE_OPTIONS, values.businessType) },
      {
        label: 'Registration status',
        value: getOptionLabel(BUSINESS_REGISTRATION_OPTIONS, values.businessRegistrationStatus),
      },
      {
        label: 'Years in business',
        value: values.yearsInBusiness !== '' && values.yearsInBusiness !== undefined
          ? `${values.yearsInBusiness} years`
          : '',
      },
      {
        label: 'Your yearly business income',
        value: values.annualBusinessIncome !== '' && values.annualBusinessIncome !== undefined
          ? formatCurrency(toNonNegativeNumber(values.annualBusinessIncome))
          : '',
      },
    )
  } else if (type === 'unemployed') {
    rows.push(
      {
        label: 'Current status',
        value: getOptionLabel(OCCUPATION_STATUS_OPTIONS, values.currentOccupationStatus),
      },
      { label: 'Other income sources', value: values.otherIncomeSources?.trim() },
      { label: 'Financial support details', value: values.financialSupportInfo?.trim() },
    )
  }

  return rows.filter((row) => Boolean(row.value))
}

export function getFinancialSummaryRows(values = {}) {
  const type = values.employmentType
  const rows = []

  const pushMoney = (label, raw) => {
    if (raw === '' || raw === null || raw === undefined) return
    const num = Number(raw)
    if (!Number.isFinite(num)) return
    rows.push({ label, value: formatCurrency(num) })
  }

  if (type === 'student') {
    pushMoney('Part-time income (monthly)', values.partTimeIncome)
    pushMoney('Other income (monthly)', values.otherIncomeAmount)
    if (values.otherIncomeSources?.trim()) {
      rows.push({ label: 'Other income details', value: values.otherIncomeSources.trim() })
    }
    pushMoney('Family / scholarship support (monthly)', values.financialSupportAmount)
    if (values.financialSupportInfo?.trim()) {
      rows.push({ label: 'Support details', value: values.financialSupportInfo.trim() })
    }
  } else if (type === 'salaried') {
    pushMoney('Monthly salary', values.monthlySalary)
    pushMoney('Your yearly salary', values.annualSalary)
    pushMoney('Existing loans or monthly payments', values.existingObligations)
  } else if (type === 'self-employed') {
    pushMoney('Monthly business income', values.monthlyBusinessIncome)
    pushMoney('Your yearly business income', values.annualBusinessIncome)
    pushMoney('Existing loans or monthly payments', values.existingObligations)
  } else if (type === 'unemployed') {
    pushMoney('Other income (monthly)', values.otherIncomeAmount)
    if (values.otherIncomeSources?.trim()) {
      rows.push({ label: 'Other income details', value: values.otherIncomeSources.trim() })
    }
    pushMoney('Financial support (monthly)', values.financialSupportAmount)
    if (values.financialSupportInfo?.trim()) {
      rows.push({ label: 'Support details', value: values.financialSupportInfo.trim() })
    }
    pushMoney('Existing loans or monthly payments', values.existingObligations)
  }

  if (values.existingCardsCount !== '' && values.existingCardsCount !== undefined) {
    rows.push({ label: 'Existing credit cards', value: String(values.existingCardsCount) })
  }

  return rows.filter((row) => Boolean(row.value))
}

export function normalizeProfileEmploymentType(status = '') {
  if (status === 'student') return 'student'
  if (status === 'self-employed' || status === 'contractor') return 'self-employed'
  if (status === 'retired' || status === 'unemployed') return 'unemployed'
  if (status === 'salaried') return 'salaried'
  return ''
}

export function createEmptyApplicationDraft(user) {
  const mappedEmployment = normalizeProfileEmploymentType(user?.employmentStatus)
  const annual =
    user?.annualIncome === '' || user?.annualIncome === undefined
      ? ''
      : String(user.annualIncome)
  const monthly =
    annual && Number(annual) > 0 ? String(Math.round(Number(annual) / 12)) : ''

  return {
    // Step 1: Personal & Indian address
    fullName: user?.fullName ?? '',
    dateOfBirth: '',
    email: user?.email ?? '',
    mobile: user?.mobile ?? '',
    houseFlatNumber: user?.houseFlatNumber ?? '',
    streetArea: user?.streetArea ?? '',
    city: user?.city ?? '',
    state: user?.state ?? '',
    pinCode: user?.pinCode ?? '',
    country: user?.country ?? 'India',
    documentType: 'PAN',
    documentNumber: '',

    // Step 2: Dynamic Employment (all fields kept when switching types)
    employmentType: mappedEmployment,

    // Student
    collegeName: '',
    courseDegree: '',
    currentYearOfStudy: '',
    expectedGraduationYear: '',
    studentIncomeSource: '',

    // Salaried
    companyName: mappedEmployment === 'salaried' ? (user?.employerName ?? '') : '',
    jobTitle: mappedEmployment === 'salaried' ? (user?.jobTitle ?? '') : '',
    employmentStartDate: '',
    annualSalary: mappedEmployment === 'salaried' ? annual : '',
    workExperience: '',
    salaryPaymentFrequency: '',

    // Self-Employed
    businessName: mappedEmployment === 'self-employed' ? (user?.employerName ?? '') : '',
    businessType: '',
    businessRegistrationStatus: '',
    yearsInBusiness: '',
    annualBusinessIncome: mappedEmployment === 'self-employed' ? annual : '',

    // Currently Not Working
    currentOccupationStatus: '',
    otherIncomeSources: '',
    financialSupportInfo: '',

    // Step 3: Dynamic Financials
    monthlySalary: mappedEmployment === 'salaried' ? monthly : '',
    monthlyBusinessIncome: mappedEmployment === 'self-employed' ? monthly : '',
    partTimeIncome: '',
    otherIncomeAmount: '',
    financialSupportAmount: '',
    existingCardsCount: user?.isDemoAccount ? '2' : '0',
    existingObligations: '0',

    // Step 4: Confirmation
    confirmed: false,
  }
}

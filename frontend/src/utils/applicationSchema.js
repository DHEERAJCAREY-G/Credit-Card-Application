import { formatCurrency } from './formatters.js'

/**
 * Single source of truth for dynamic employment types, financial options,
 * income annualization, and filtered summary row generation.
 */

export const DYNAMIC_EMPLOYMENT_TYPES = [
  { value: 'student', label: 'Student' },
  { value: 'salaried', label: 'Salaried Employee' },
  { value: 'self-employed', label: 'Self-Employed' },
  { value: 'unemployed', label: 'Unemployed' },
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
  { value: 'bi-weekly', label: 'Bi-weekly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'semi-monthly', label: 'Semi-monthly' },
]

export const BUSINESS_TYPE_OPTIONS = [
  { value: 'sole-proprietorship', label: 'Sole Proprietorship' },
  { value: 'llc', label: 'LLC / Limited Liability' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'freelance', label: 'Freelance / Consulting' },
]

export const BUSINESS_REGISTRATION_OPTIONS = [
  { value: 'registered', label: 'Registered Business' },
  { value: 'pending', label: 'Registration Pending' },
  { value: 'unregistered', label: 'Unregistered / Independent' },
]

export const OCCUPATION_STATUS_OPTIONS = [
  { value: 'job-seeking', label: 'Actively Seeking Employment' },
  { value: 'career-break', label: 'Career Break / Sabbatical' },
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
 * Computes effective annual income across ALL employment types without ever
 * assuming students or unemployed applicants have zero income.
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

  // Fallback if employmentType not yet chosen
  return toNonNegativeNumber(values.annualSalary)
}

/**
 * Returns only relevant, non-empty employment summary rows for Review & Tracking.
 */
export function getEmploymentSummaryRows(values = {}) {
  const type = values.employmentType
  const rows = [
    { label: 'Employment Type', value: getOptionLabel(DYNAMIC_EMPLOYMENT_TYPES, type) },
  ]

  if (type === 'student') {
    rows.push(
      { label: 'College / University', value: values.collegeName?.trim() },
      { label: 'Course / Degree', value: values.courseDegree?.trim() },
      { label: 'Current Year of Study', value: getOptionLabel(STUDY_YEAR_OPTIONS, values.currentYearOfStudy) },
      { label: 'Expected Graduation Year', value: values.expectedGraduationYear ? String(values.expectedGraduationYear) : '' },
      { label: 'Income Source', value: values.studentIncomeSource?.trim() },
    )
  } else if (type === 'salaried') {
    rows.push(
      { label: 'Company Name', value: values.companyName?.trim() },
      { label: 'Job Title', value: values.jobTitle?.trim() },
      { label: 'Employment Start Date', value: values.employmentStartDate },
      {
        label: 'Annual Salary',
        value: values.annualSalary !== '' && values.annualSalary !== undefined
          ? formatCurrency(toNonNegativeNumber(values.annualSalary))
          : '',
      },
      {
        label: 'Work Experience',
        value: values.workExperience !== '' && values.workExperience !== undefined
          ? `${values.workExperience} years`
          : '',
      },
      {
        label: 'Payment Frequency',
        value: getOptionLabel(PAYMENT_FREQUENCY_OPTIONS, values.salaryPaymentFrequency),
      },
    )
  } else if (type === 'self-employed') {
    rows.push(
      { label: 'Business Name', value: values.businessName?.trim() },
      { label: 'Business Type', value: getOptionLabel(BUSINESS_TYPE_OPTIONS, values.businessType) },
      {
        label: 'Registration Status',
        value: getOptionLabel(BUSINESS_REGISTRATION_OPTIONS, values.businessRegistrationStatus),
      },
      {
        label: 'Years in Business',
        value: values.yearsInBusiness !== '' && values.yearsInBusiness !== undefined
          ? `${values.yearsInBusiness} years`
          : '',
      },
      {
        label: 'Annual Business Income',
        value: values.annualBusinessIncome !== '' && values.annualBusinessIncome !== undefined
          ? formatCurrency(toNonNegativeNumber(values.annualBusinessIncome))
          : '',
      },
    )
  } else if (type === 'unemployed') {
    rows.push(
      {
        label: 'Current Occupation Status',
        value: getOptionLabel(OCCUPATION_STATUS_OPTIONS, values.currentOccupationStatus),
      },
      { label: 'Other Income Sources', value: values.otherIncomeSources?.trim() },
      { label: 'Financial Support', value: values.financialSupportInfo?.trim() },
    )
  }

  return rows.filter((row) => Boolean(row.value))
}

/**
 * Returns only relevant, non-empty financial summary rows for Review & Tracking.
 */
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
    pushMoney('Part-Time Income (Monthly)', values.partTimeIncome)
    pushMoney('Other Income (Monthly)', values.otherIncomeAmount)
    if (values.otherIncomeSources?.trim()) {
      rows.push({ label: 'Other Income Details', value: values.otherIncomeSources.trim() })
    }
    pushMoney('Financial Support (Monthly)', values.financialSupportAmount)
    if (values.financialSupportInfo?.trim()) {
      rows.push({ label: 'Financial Support Details', value: values.financialSupportInfo.trim() })
    }
  } else if (type === 'salaried') {
    pushMoney('Monthly Salary', values.monthlySalary)
    pushMoney('Annual Salary', values.annualSalary)
    pushMoney('Existing Monthly Obligations', values.existingObligations)
  } else if (type === 'self-employed') {
    pushMoney('Monthly Business Income', values.monthlyBusinessIncome)
    pushMoney('Annual Business Income', values.annualBusinessIncome)
    pushMoney('Existing Monthly Obligations', values.existingObligations)
  } else if (type === 'unemployed') {
    pushMoney('Other Income (Monthly)', values.otherIncomeAmount)
    if (values.otherIncomeSources?.trim()) {
      rows.push({ label: 'Other Income Details', value: values.otherIncomeSources.trim() })
    }
    pushMoney('Financial Support (Monthly)', values.financialSupportAmount)
    if (values.financialSupportInfo?.trim()) {
      rows.push({ label: 'Financial Support Details', value: values.financialSupportInfo.trim() })
    }
    pushMoney('Existing Monthly Obligations', values.existingObligations)
  }

  if (values.existingCardsCount !== '' && values.existingCardsCount !== undefined) {
    rows.push({ label: 'Existing Credit Cards', value: String(values.existingCardsCount) })
  }

  return rows.filter((row) => Boolean(row.value))
}

/**
 * Normalizes a legacy employment status from a user profile into one of the
 * 4 supported dynamic application employment types.
 */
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
    // Step 1: Personal
    fullName: user?.fullName ?? '',
    dateOfBirth: '',
    email: user?.email ?? '',
    mobile: user?.mobile ?? '',
    address: user?.addressLine ?? '',
    city: user?.city ?? '',
    state: user?.state ?? '',
    postalCode: user?.postalCode ?? '',

    // Step 2: Dynamic Employment (all fields retained when switching types!)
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

    // Unemployed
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

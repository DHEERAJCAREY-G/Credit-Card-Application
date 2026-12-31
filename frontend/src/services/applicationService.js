import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import {
  computeEffectiveAnnualIncome,
  formatFullIndianAddress,
  getEmploymentSummaryRows,
  getFinancialSummaryRows,
} from '../utils/applicationSchema'
import { evaluateDemoEligibility } from '../utils/eligibility'
import {
  formatCurrency,
  formatIndianDate,
  getTodayIndianDate,
} from '../utils/formatters'
import {
  getUserApplications,
  saveUserApplications,
} from './demoRepository'
import { issueDemoCardForApplication, mapBackendCardSummary } from './cardService'
import {
  APPLICATION_STATUS,
  DEMO_APPLICATIONS,
} from './mock/mockApplicationData'

function delay(ms = 240) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function generateUniqueApplicationId(existingList = []) {
  const year = new Date().getFullYear()
  const existingIds = new Set(existingList.map((item) => item.id))
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const suffix = String(Math.floor(1000 + Math.random() * 9000))
    const candidate = `NV-${year}-${suffix}`
    if (!existingIds.has(candidate)) return candidate
  }
  return `NV-${year}-${String(Date.now()).slice(-6)}`
}

function formatToday() {
  return getTodayIndianDate()
}

function getSeedForUser(user) {
  return user?.isDemoAccount ? DEMO_APPLICATIONS : []
}

function mapBackendStatus(status) {
  switch (status) {
    case 'APPROVED':
      return APPLICATION_STATUS.APPROVED
    case 'DOCUMENTS_REQUIRED':
      return APPLICATION_STATUS.DOCUMENTS_REQUIRED
    case 'REJECTED':
      return APPLICATION_STATUS.REJECTED
    case 'PENDING':
    default:
      return APPLICATION_STATUS.PENDING
  }
}

function mapCardProductName(cardType, status) {
  if (status === 'DOCUMENTS_REQUIRED') return 'Additional Document Review'
  switch (cardType) {
    case 'PLATINUM':
      return 'NIVORA Platinum'
    case 'GOLD':
      return 'NIVORA Gold'
    case 'VISA':
      return 'NIVORA Visa'
    default:
      return 'Credit Card Application'
  }
}

function mapEmploymentTypeToBackend(employmentType = '') {
  switch (employmentType) {
    case 'self-employed':
      return 'SELF_EMPLOYED'
    case 'student':
      return 'STUDENT'
    case 'unemployed':
      return 'UNEMPLOYED'
    case 'salaried':
    default:
      return 'SALARIED'
  }
}

function resolveEmployerName(formValues = {}) {
  switch (formValues.employmentType) {
    case 'salaried':
      return formValues.companyName?.trim() || undefined
    case 'self-employed':
      return formValues.businessName?.trim() || undefined
    case 'student':
      return formValues.collegeName?.trim() || undefined
    default:
      return undefined
  }
}

function normalizePhoneForBackend(rawMobile = '') {
  const digits = String(rawMobile).replace(/\D/g, '')
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10)
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}

function buildBackendTimeline(dto, submittedDate, updatedDate) {
  const mappedStatus = mapBackendStatus(dto.status)
  if (mappedStatus === APPLICATION_STATUS.APPROVED) {
    return [
      {
        label: 'Application received',
        date: submittedDate,
        state: 'completed',
        detail: `Submitted as ${dto.applicationId}.`,
      },
      {
        label: 'Credit score evaluated',
        date: submittedDate,
        state: 'completed',
        detail: `Authoritative backend credit score: ${dto.creditScore}.`,
      },
      {
        label: 'Approved',
        date: updatedDate,
        state: 'completed',
        detail: dto.message,
      },
    ]
  }
  if (mappedStatus === APPLICATION_STATUS.DOCUMENTS_REQUIRED) {
    return [
      {
        label: 'Application received',
        date: submittedDate,
        state: 'completed',
        detail: `Submitted as ${dto.applicationId}.`,
      },
      {
        label: 'Credit score evaluated',
        date: submittedDate,
        state: 'completed',
        detail: `Score ${dto.creditScore} — routed for additional document review.`,
      },
      {
        label: 'Additional documents required',
        date: updatedDate,
        state: 'warning',
        detail: dto.message,
      },
    ]
  }
  return [
    {
      label: 'Application received',
      date: submittedDate,
      state: 'completed',
      detail: `Submitted as ${dto.applicationId}.`,
    },
    {
      label: 'Status update',
      date: updatedDate,
      state: mappedStatus === APPLICATION_STATUS.REJECTED ? 'danger' : 'active',
      detail: dto.message || 'Application is being processed.',
    },
  ]
}

function buildBackendNextSteps(dto) {
  if (dto.status === 'APPROVED') {
    return [
      'Review your masked card details and credit limit inside My Cards.',
      dto.firstTimeLogin
        ? 'Complete your mandatory first-time 4-digit PIN setup before first use.'
        : 'Your card PIN setup is complete.',
    ]
  }
  if (dto.status === 'DOCUMENTS_REQUIRED') {
    return [
      'A credit score of 50 never causes an automatic rejection.',
      'Keep recent income proof and your identity document ready for manual verification.',
    ]
  }
  return ['Check back on this page for live backend status updates.']
}

function buildSnapshotFromDto(dto) {
  const personalSummary = [
    dto.fullName && { label: 'Full name', value: dto.fullName },
    dto.dateOfBirth && { label: 'Date of birth', value: formatIndianDate(dto.dateOfBirth) },
    dto.email && { label: 'Email address', value: dto.email },
    dto.phoneNumber && { label: 'Mobile number', value: dto.phoneNumber },
    dto.address && { label: 'Home address', value: dto.address },
    dto.documentType && {
      label: 'Identity document',
      value: `${dto.documentType}${dto.maskedDocumentNumber ? ` · ${dto.maskedDocumentNumber}` : ''}`,
    },
  ].filter(Boolean)

  const employmentSummary = [
    dto.employmentType && { label: 'Employment type', value: dto.employmentType },
    dto.employerName && { label: 'Employer / Institution', value: dto.employerName },
  ].filter(Boolean)

  const financialSummary = [
    dto.annualSalary !== null &&
      dto.annualSalary !== undefined && {
        label: 'Annual income',
        value: formatCurrency(Number(dto.annualSalary)),
      },
    dto.existingCardCount !== null &&
      dto.existingCardCount !== undefined && {
        label: 'Existing credit cards',
        value: String(dto.existingCardCount),
      },
  ].filter(Boolean)

  return { personalSummary, employmentSummary, financialSummary }
}

export function mapBackendApplicationResponse(dto) {
  const submittedDate = dto.createdAt ? formatIndianDate(dto.createdAt) : formatToday()
  const updatedDate = dto.updatedAt ? formatIndianDate(dto.updatedAt) : submittedDate
  const mappedStatus = mapBackendStatus(dto.status)
  const snapshot = buildSnapshotFromDto(dto)

  return {
    id: dto.applicationId,
    customerId: dto.customerId,
    applicantName: dto.fullName,
    product: mapCardProductName(dto.cardType, dto.status),
    submittedAt: submittedDate,
    updatedAt: updatedDate,
    status: mappedStatus,
    score: dto.creditScore ?? null,
    creditLimit: dto.creditLimit !== null && dto.creditLimit !== undefined ? Number(dto.creditLimit) : null,
    cardId: dto.maskedCardNumber ? dto.applicationId : null,
    maskedCardNumber: dto.maskedCardNumber || null,
    temporaryCardNumber: dto.temporaryCardNumber || null,
    temporaryPin: dto.temporaryPin || null,
    firstTimeLogin: dto.firstTimeLogin ?? null,
    isDemoSubmission: false,
    isEstimate: false,
    personalSummary: snapshot.personalSummary,
    employmentSummary: snapshot.employmentSummary,
    financialSummary: snapshot.financialSummary,
    summary: dto.message || '',
    nextSteps: buildBackendNextSteps(dto),
    timeline: buildBackendTimeline(dto, submittedDate, updatedDate),
  }
}

/**
 * Returns applications for the signed-in customer.
 */
export async function getApplications(user) {
  if (!APP_CONFIG.useMockData) {
    const response = await apiClient.get('/applications')
    const list = Array.isArray(response.data) ? response.data : []
    return list.map(mapBackendApplicationResponse)
  }

  await delay(180)
  return getUserApplications(user?.id, getSeedForUser(user))
}

/**
 * Loads a single application by ID.
 */
export async function getApplicationById(applicationId, user) {
  if (!APP_CONFIG.useMockData) {
    const response = await apiClient.get(`/applications/${applicationId}`)
    return mapBackendApplicationResponse(response.data)
  }

  await delay(160)
  const userApps = getUserApplications(user?.id, getSeedForUser(user))
  const exact = userApps.find(
    (app) => app.id.toLowerCase() === String(applicationId).toLowerCase(),
  )
  return exact || null
}

/**
 * Fetches authoritative stored customer credit score from GET /api/credit-scores/{customerId}.
 */
export async function getCustomerCreditScore(customerId) {
  if (!APP_CONFIG.useMockData && customerId) {
    const response = await apiClient.get(`/credit-scores/${customerId}`)
    return response.data
  }
  return null
}

export async function getApplicationDraft() {
  if (APP_CONFIG.useMockData) return null
  try {
    const response = await apiClient.get('/applications/draft')
    return response.status === 204 ? null : response.data || null
  } catch {
    return null
  }
}

export async function saveApplicationDraft(draft) {
  if (APP_CONFIG.useMockData || !draft) return
  try {
    const safeDraft = { ...draft }
    delete safeDraft.confirmed
    await apiClient.put('/applications/draft', safeDraft)
  } catch {
    // Non-blocking background draft save
  }
}

export async function clearApplicationDraft() {
  if (APP_CONFIG.useMockData) return
  try {
    await apiClient.delete('/applications/draft')
  } catch {
    // Non-blocking draft cleanup
  }
}

/**
 * Submits a credit card application via POST /api/applications.
 */
export async function submitApplication(formValues, user, existingCreditScore = null) {
  if (!APP_CONFIG.useMockData) {
    const payload = {
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim().toLowerCase(),
      phoneNumber: normalizePhoneForBackend(formValues.mobile),
      dateOfBirth: formValues.dateOfBirth,
      address: formatFullIndianAddress(formValues),
      employmentType: mapEmploymentTypeToBackend(formValues.employmentType),
      employerName: resolveEmployerName(formValues),
      annualSalary: computeEffectiveAnnualIncome(formValues),
      existingCardCount: Number(formValues.existingCardsCount || 0),
      documentType: formValues.documentType || 'PAN',
      documentNumber: String(formValues.documentNumber || '').trim().toUpperCase(),
    }

    const response = await apiClient.post('/applications', payload)
    const dto = response.data
    const application = mapBackendApplicationResponse(dto)

    let issuedCard = null
    if (dto.status === 'APPROVED' && dto.maskedCardNumber) {
      issuedCard = mapBackendCardSummary({
        cardId: dto.applicationId,
        applicationId: dto.applicationId,
        customerId: dto.customerId,
        cardholderName: dto.fullName,
        cardType: dto.cardType,
        maskedCardNumber: dto.maskedCardNumber,
        creditLimit: dto.creditLimit,
        firstTimeLogin: dto.firstTimeLogin,
        createdAt: dto.createdAt,
        updatedAt: dto.updatedAt,
      })
      if (dto.temporaryCardNumber) {
        issuedCard.temporaryCardNumber = dto.temporaryCardNumber
      }
      if (dto.temporaryPin) {
        issuedCard.temporaryPin = dto.temporaryPin
      }
    }

    return { application, issuedCard }
  }

  await delay(550)

  const existingApps = getUserApplications(user?.id, getSeedForUser(user))
  const id = generateUniqueApplicationId(existingApps)
  const submittedAt = formatToday()

  const eligibility = evaluateDemoEligibility({
    existingCreditScore,
    applicationValues: formValues,
  })

  const isDocReview = eligibility.score === 50
  const status = isDocReview
    ? APPLICATION_STATUS.DOCUMENTS_REQUIRED
    : APPLICATION_STATUS.APPROVED

  const personalRows = [
    { label: 'Full name', value: formValues.fullName?.trim() },
    { label: 'Date of birth', value: formValues.dateOfBirth ? formatIndianDate(formValues.dateOfBirth) : '' },
    { label: 'Email address', value: formValues.email?.trim() },
    { label: 'Mobile number', value: formValues.mobile?.trim() },
    { label: 'Your home address', value: formatFullIndianAddress(formValues) },
  ].filter((row) => Boolean(row.value))

  const employmentRows = getEmploymentSummaryRows(formValues)
  const financialRows = getFinancialSummaryRows(formValues)

  let issuedCard = null
  if (!isDocReview) {
    issuedCard = await issueDemoCardForApplication(user, {
      applicationId: id,
      cardholderName: formValues.fullName.trim(),
      eligibility,
      issuedDate: submittedAt,
    })
  }

  const newApplication = {
    id,
    userId: user?.id,
    applicantName: formValues.fullName.trim(),
    email: formValues.email.trim(),
    product: isDocReview ? 'Additional Document Review' : eligibility.cardName,
    submittedAt,
    updatedAt: submittedAt,
    status,
    score: eligibility.score,
    creditLimit: isDocReview ? null : eligibility.creditLimit,
    cardId: issuedCard?.id ?? null,
    isDemoSubmission: true,
    isEstimate: true,
    personalSummary: personalRows,
    employmentSummary: employmentRows,
    financialSummary: financialRows,
    eligibilityReason: eligibility.reason,
    summary: isDocReview
      ? 'Estimated score 50 is NOT a rejection. We need a few more documents so our team can check your application fairly.'
      : `Estimated match: ${eligibility.cardName} with ${formatCurrency(eligibility.creditLimit)} credit limit based on score ${eligibility.score} (demo).`,
    nextSteps: isDocReview
      ? [
          'Keep your recent salary slips, income proof, or bank statement ready.',
          'Keep your Aadhaar, PAN, or Passport and address proof ready.',
        ]
      : [
          `View your masked ${eligibility.cardName} in My Cards.`,
          'Complete first-time 4-digit PIN setup before making your first payment.',
        ],
    timeline: [
      {
        label: 'Application submitted',
        date: submittedAt,
        state: 'completed',
        detail: `Saved with application number ${id}.`,
      },
      {
        label: 'Profile & financial details checked',
        date: submittedAt,
        state: 'completed',
        detail: eligibility.reason,
      },
      {
        label: isDocReview ? 'Additional documents required' : 'Estimated card match ready',
        date: submittedAt,
        state: isDocReview ? 'warning' : 'completed',
        detail: isDocReview
          ? 'Score 50 needs a manual document check — never an automatic rejection.'
          : `${eligibility.cardName} (${formatCurrency(eligibility.creditLimit)} limit).`,
      },
    ],
  }

  const nextApps = [newApplication, ...existingApps]
  saveUserApplications(user?.id, nextApps)

  return { application: newApplication, issuedCard }
}

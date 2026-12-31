import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import {
  getEmploymentSummaryRows,
  getFinancialSummaryRows,
} from '../utils/applicationSchema'
import { evaluateDemoEligibility } from '../utils/eligibility'
import { formatCurrency } from '../utils/formatters'
import {
  getUserApplications,
  saveUserApplications,
} from './demoRepository'
import { issueDemoCardForApplication } from './cardService'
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
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function getSeedForUser(user) {
  return user?.isDemoAccount ? DEMO_APPLICATIONS : []
}

/**
 * Returns all persisted demo applications for the signed-in customer.
 */
export async function getApplications(user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error('Backend applications endpoint contract is not configured yet.')
  }

  await delay(180)
  return getUserApplications(user?.id, getSeedForUser(user))
}

/**
 * Loads a single application by ID for the signed-in customer (never generates a new ID).
 */
export async function getApplicationById(applicationId, user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error('Backend application tracking endpoint contract is not configured yet.')
  }

  await delay(160)
  const userApps = getUserApplications(user?.id, getSeedForUser(user))
  const exact = userApps.find(
    (app) => app.id.toLowerCase() === String(applicationId).toLowerCase(),
  )
  return exact || null
}

/**
 * Submits a complete credit card application using actual customer data.
 * Generates a unique demo reference ID, persists non-sensitive application data,
 * and issues a demo masked card when the demo estimate maps to an approved tier.
 *
 * Future Spring Boot integration: swap with confirmed apiClient POST call.
 */
export async function submitApplication(formValues, user, existingCreditScore = null) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error('Backend application submission endpoint contract is not configured yet.')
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
    { label: 'Full Name', value: formValues.fullName?.trim() },
    { label: 'Date of Birth', value: formValues.dateOfBirth },
    { label: 'Email', value: formValues.email?.trim() },
    { label: 'Mobile', value: formValues.mobile?.trim() },
    {
      label: 'Address',
      value: [formValues.address, formValues.city, formValues.state, formValues.postalCode]
        .filter(Boolean)
        .join(', '),
    },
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
      ? 'Estimated score 50 is NOT an automatic rejection. Supplemental documents are requested for fair manual review.'
      : `Demo estimate approved ${eligibility.cardName} (${eligibility.score} score, ${formatCurrency(eligibility.creditLimit)} limit). Actual approval and limits will be determined by the Spring Boot backend.`,
    nextSteps: isDocReview
      ? [
          'Prepare proof of income, financial support, or bank statements.',
          'Prepare a valid government-issued photo ID and address verification.',
          'Document upload will connect once the Spring Boot backend API is available.',
        ]
      : [
          `View your new masked ${eligibility.cardName} card inside My Cards.`,
          'Complete first-time PIN setup securely before activating physical card usage.',
          'Remember: actual approval and credit limits are determined server-side.',
        ],
    timeline: [
      {
        label: 'Application Submitted',
        date: submittedAt,
        state: 'completed',
        detail: `Submitted with reference ${id}.`,
      },
      {
        label: 'Demo Eligibility Evaluated',
        date: submittedAt,
        state: 'completed',
        detail: `Estimated score ${eligibility.score} (${eligibility.reason})`,
      },
      isDocReview
        ? {
            label: 'Additional Documents Required',
            date: 'Current',
            state: 'warning',
            detail: 'Routed to manual document review — not automatically rejected.',
          }
        : {
            label: 'Approved (Demo Estimate)',
            date: submittedAt,
            state: 'completed',
            detail: `${eligibility.cardName} issued with ${formatCurrency(eligibility.creditLimit)} demo limit.`,
          },
    ],
  }

  const nextList = [newApplication, ...existingApps]
  saveUserApplications(user?.id, nextList)

  return { application: newApplication, issuedCard }
}

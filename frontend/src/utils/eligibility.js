import { computeEffectiveAnnualIncome } from './applicationSchema.js'

/**
 * Demo-mode eligibility estimate helper using existing numeric business rules.
 * IMPORTANT: Thresholds and limits are formatted in Indian Rupees (₹) WITHOUT
 * applying an arbitrary exchange rate conversion. The backend team must confirm
 * final INR thresholds and limits.
 */

export const SCORE_OUTCOMES = {
  500: {
    score: 500,
    tier: 'Platinum',
    cardName: 'NIVORA Platinum',
    variant: 'platinum',
    network: 'VISA SIGNATURE',
    creditLimit: 40000,
    status: 'Approved',
    tone: 'success',
    reason: 'Your yearly income is above ₹2,00,000, matching our Platinum card estimate.',
  },
  300: {
    score: 300,
    tier: 'Gold',
    cardName: 'NIVORA Gold',
    variant: 'gold',
    network: 'MASTERCARD WORLD',
    creditLimit: 20000,
    status: 'Approved',
    tone: 'success',
    reason: 'Holding 2 or more existing credit cards matches our Gold card estimate.',
  },
  150: {
    score: 150,
    tier: 'Visa',
    cardName: 'NIVORA Visa',
    variant: 'visa',
    network: 'VISA',
    creditLimit: 10000,
    status: 'Approved',
    tone: 'success',
    reason: 'Your yearly income is between ₹50,000 and ₹2,00,000, matching our Visa card estimate.',
  },
  50: {
    score: 50,
    tier: 'Document Check',
    cardName: 'We need a few more documents',
    variant: 'visa',
    network: 'MANUAL REVIEW',
    creditLimit: 0,
    status: 'Additional Documents Required',
    tone: 'warning',
    reason:
      'Your yearly income is below ₹50,000. This is not a rejection — we simply need a few more documents for a fair review.',
  },
}

export function evaluateDemoEligibility({
  existingCreditScore = null,
  existingCardsCount = 0,
  annualSalary = 0,
  applicationValues = null,
}) {
  const effectiveAnnualIncome = applicationValues
    ? computeEffectiveAnnualIncome(applicationValues)
    : Number(annualSalary) || 0

  const numericCards = Number(applicationValues?.existingCardsCount ?? existingCardsCount) || 0

  if (
    existingCreditScore !== null &&
    existingCreditScore !== undefined &&
    SCORE_OUTCOMES[existingCreditScore]
  ) {
    return {
      ...SCORE_OUTCOMES[existingCreditScore],
      effectiveAnnualIncome,
      source: 'existing_score',
      reason: `Matched using your saved score (${existingCreditScore}).`,
    }
  }

  if (numericCards >= 2) {
    return { ...SCORE_OUTCOMES[300], effectiveAnnualIncome, source: 'existing_cards' }
  }

  if (effectiveAnnualIncome > 200000) {
    return { ...SCORE_OUTCOMES[500], effectiveAnnualIncome, source: 'annual_income' }
  }

  if (effectiveAnnualIncome >= 50000) {
    return { ...SCORE_OUTCOMES[150], effectiveAnnualIncome, source: 'annual_income' }
  }

  return { ...SCORE_OUTCOMES[50], effectiveAnnualIncome, source: 'annual_income' }
}

export function getTierByScore(score) {
  return SCORE_OUTCOMES[score] || null
}

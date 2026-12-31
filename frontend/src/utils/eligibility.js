import { computeEffectiveAnnualIncome } from './applicationSchema.js'

/**
 * Demo-mode eligibility preview helper aligned with NIVORA business rules.
 * IMPORTANT: The Spring Boot backend is always the ultimate source of truth
 * for credit scoring, approvals, and credit limits.
 *
 * Rules:
 * 1. Existing stored credit score takes precedence when available.
 * 2. Two or more existing credit cards -> score 300 (Gold, $20,000 limit).
 * 3. Annual income/salary above $200,000 -> score 500 (Platinum, $40,000 limit).
 * 4. Annual income/salary $50,000–$200,000 -> score 150 (Visa, $10,000 limit).
 * 5. Annual income/salary below $50,000 -> score 50 (Additional Documents Required).
 *
 * Student status alone is NEVER used to determine eligibility.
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
    reason: 'Annual income above $200,000 qualifies for our flagship Platinum tier estimate.',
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
    reason: 'Holding two or more existing credit cards maps to our Gold tier estimate.',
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
    reason: 'Annual income between $50,000 and $200,000 maps to our Visa tier estimate.',
  },
  50: {
    score: 50,
    tier: 'Document Review',
    cardName: 'Additional Documents Required',
    variant: 'visa',
    network: 'MANUAL REVIEW',
    creditLimit: 0,
    status: 'Additional Documents Required',
    tone: 'warning',
    reason:
      'Annual income below $50,000 is not an automatic rejection. Additional documentation is requested for fair manual review.',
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
      reason: `Matched using existing stored credit score (${existingCreditScore}).`,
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

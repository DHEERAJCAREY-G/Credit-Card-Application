import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import { getUserCards, saveUserCards } from './demoRepository'
import { DEMO_CREDIT_CARDS } from './mock/mockApplicationData'

function delay(ms = 180) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function getSeedForUser(user) {
  return user?.isDemoAccount ? DEMO_CREDIT_CARDS : []
}

function generateUniqueLastFour(existingCards = []) {
  const used = new Set(existingCards.map((c) => c.lastFour))
  for (let i = 0; i < 30; i += 1) {
    const candidate = String(Math.floor(1000 + Math.random() * 9000))
    if (!used.has(candidate)) return candidate
  }
  return String(Date.now()).slice(-4)
}

function getExpiryFiveYearsOut() {
  const future = new Date()
  future.setFullYear(future.getFullYear() + 5)
  const month = String(future.getMonth() + 1).padStart(2, '0')
  const year = String(future.getFullYear()).slice(-2)
  return `${month}/${year}`
}

/**
 * Retrieves masked credit card summaries strictly belonging to the signed-in user.
 */
export async function getCreditCards(user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error('Backend credit cards endpoint contract is not configured yet.')
  }

  await delay(160)
  return getUserCards(user?.id, getSeedForUser(user))
}

/**
 * Retrieves a single masked card summary by ID scoped to the signed-in user.
 */
export async function getCreditCardById(cardId, user) {
  const cards = await getCreditCards(user)
  return cards.find((card) => card.id === cardId) || null
}

/**
 * Creates a unique masked demo card tied to the customer's submitted application.
 * Never creates or stores real PANs, CVVs, or PIN values.
 */
export async function issueDemoCardForApplication(
  user,
  { applicationId, cardholderName, eligibility, issuedDate },
) {
  const existing = getUserCards(user?.id, getSeedForUser(user))
  const lastFour = generateUniqueLastFour(existing)
  const cardId = `card-${eligibility.variant}-${lastFour}`

  const newCard = {
    id: cardId,
    userId: user?.id,
    cardholderName,
    name: eligibility.cardName,
    category: eligibility.tier,
    tier: eligibility.tier,
    variant: eligibility.variant,
    network: eligibility.network,
    lastFour,
    expiry: getExpiryFiveYearsOut(),
    creditLimit: eligibility.creditLimit,
    availableCredit: eligibility.creditLimit,
    status: 'Active',
    pinConfigured: false,
    issuedDate,
    billingCycle: '15th of each month',
    rewardTier:
      eligibility.tier === 'Platinum'
        ? '5x Global Travel & Dining (Demo)'
        : eligibility.tier === 'Gold'
          ? '3x Dining & Travel (Demo)'
          : '2x Everyday Purchases (Demo)',
    applicationId,
  }

  const nextCards = [newCard, ...existing]
  saveUserCards(user?.id, nextCards)
  return newCard
}

/**
 * Simulates first-time PIN setup in demo mode.
 *
 * SECURITY GUARANTEE:
 * - Never accepts or persists the PIN value in storage, state, or logs.
 * - Actual PIN hashing and activation MUST be handled securely by the backend.
 */
export async function setupCardPin(cardId, user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error('Backend PIN setup endpoint contract is not configured yet.')
  }

  await delay(450)
  const existing = getUserCards(user?.id, getSeedForUser(user))
  const updated = existing.map((card) =>
    card.id === cardId ? { ...card, pinConfigured: true } : card,
  )
  saveUserCards(user?.id, updated)

  return {
    simulated: true,
    cardId,
    pinConfigured: true,
  }
}

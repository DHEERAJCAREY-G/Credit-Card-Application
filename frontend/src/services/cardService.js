import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import { formatIndianDate } from '../utils/formatters'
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

function mapCardTierMeta(cardType = '') {
  switch (String(cardType).toUpperCase()) {
    case 'PLATINUM':
      return {
        name: 'NIVORA Platinum',
        tier: 'Platinum',
        variant: 'platinum',
        network: 'VISA SIGNATURE',
        rewardTier: '5x Global Travel & Dining',
      }
    case 'GOLD':
      return {
        name: 'NIVORA Gold',
        tier: 'Gold',
        variant: 'gold',
        network: 'MASTERCARD WORLD',
        rewardTier: '3x Dining & Travel',
      }
    case 'VISA':
    default:
      return {
        name: 'NIVORA Visa',
        tier: 'Visa',
        variant: 'visa',
        network: 'VISA',
        rewardTier: '2x Everyday Purchases',
      }
  }
}

export function mapBackendCardSummary(dto) {
  const meta = mapCardTierMeta(dto.cardType)
  const creditLimit = dto.creditLimit !== null && dto.creditLimit !== undefined ? Number(dto.creditLimit) : 0
  const lastFour = dto.maskedCardNumber ? dto.maskedCardNumber.slice(-4) : '0000'

  return {
    id: dto.cardId,
    applicationId: dto.applicationId,
    customerId: dto.customerId,
    cardholderName: dto.cardholderName || 'CARDHOLDER',
    name: meta.name,
    category: meta.tier,
    tier: meta.tier,
    variant: meta.variant,
    network: meta.network,
    lastFour,
    maskedCardNumber: dto.maskedCardNumber,
    expiry: getExpiryFiveYearsOut(),
    creditLimit,
    availableCredit: creditLimit,
    status: 'Active',
    pinConfigured: !dto.firstTimeLogin,
    firstTimeLogin: Boolean(dto.firstTimeLogin),
    issuedDate: dto.createdAt ? formatIndianDate(dto.createdAt) : formatIndianDate(new Date()),
    billingCycle: '15th of every month',
    rewardTier: meta.rewardTier,
  }
}

/**
 * Retrieves masked credit card summaries strictly belonging to the signed-in user.
 */
export async function getCreditCards(user) {
  if (!APP_CONFIG.useMockData) {
    const response = await apiClient.get('/cards')
    const list = Array.isArray(response.data) ? response.data : []
    return list.map(mapBackendCardSummary)
  }

  await delay(160)
  return getUserCards(user?.id, getSeedForUser(user))
}

/**
 * Retrieves a single masked card summary by ID scoped to the signed-in user.
 */
export async function getCreditCardById(cardId, user) {
  const cards = await getCreditCards(user)
  return cards.find((card) => card.id === cardId || card.applicationId === cardId) || null
}

/**
 * Creates a unique masked demo card tied to the customer's submitted application.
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
 * Performs first-time PIN setup via PUT /api/cards/change-pin.
 * Never persists PINs in localStorage, sessionStorage, or logs.
 */
export async function setupCardPin(cardId, user, pinPayload = null) {
  if (!APP_CONFIG.useMockData) {
    const response = await apiClient.put('/cards/change-pin', {
      cardNumber: String(pinPayload?.cardNumber || '').replace(/\s+/g, ''),
      temporaryPin: pinPayload?.temporaryPin || '',
      documentNumber: String(pinPayload?.documentNumber || '').trim().toUpperCase(),
      newPin: pinPayload?.newPin || '',
      confirmPin: pinPayload?.confirmPin || '',
    })
    return response.data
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

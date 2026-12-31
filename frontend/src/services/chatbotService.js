import {
  HELP_FALLBACK_MESSAGE,
  HELP_WELCOME_MESSAGE,
  KNOWLEDGE_ENTRIES,
  getPageMeta,
  resolvePageKey,
} from './helpKnowledgeBase.js'
import { APPLICATION_STATUS_LABELS } from './mock/mockApplicationData.js'
import { formatCurrency } from '../utils/formatters.js'

/**
 * Rule-based NIVORA Help Assistant service.
 *
 * NOTE: This is NOT an external AI/LLM service. It uses the centralized,
 * documented NIVORA knowledge base plus live route/session context.
 * No external API keys or backend AI endpoints are used or invented.
 */

export const CHATBOT_WELCOME_MESSAGE = HELP_WELCOME_MESSAGE

export { getPageMeta }

const SENSITIVE_PATTERNS = [
  /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/,
  /\b(cvv|cvc)\s*[:=-]?\s*\d{3,4}\b/i,
  /\b(otp|pin|password)\s*[:=-]?\s*\S+/i,
]

function delay(ms = 380) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function getDynamicStatusReply(context) {
  const { user, applications = [] } = context
  if (!user) {
    return 'Please sign in first and open your Dashboard to check your application status. Click "Track" next to any application number.'
  }
  if (applications.length === 0) {
    return 'You do not have any submitted applications in this demo session yet. Open "Apply for Card" to start one.'
  }
  const latest = applications[0]
  const label = APPLICATION_STATUS_LABELS[latest.status] || latest.status
  return `Your latest record in this demo session is ${latest.id} (${latest.product}), currently showing: "${label}". Final official status always comes from the backend server.`
}

function getDynamicCreditLimitReply(context) {
  const { cards = [] } = context
  if (cards.length > 0) {
    const card = cards[0]
    return `A credit limit is the maximum amount you can spend on your card. In this demo session, your ${card.name} card shows a limit of ${formatCurrency(card.creditLimit)} with ${formatCurrency(card.availableCredit ?? card.creditLimit)} available. (Source statement lists USD limits; final INR limits require backend confirmation.)`
  }
  return 'A credit limit is the maximum amount you can spend on your card before paying it back. Documented limits are 40,000 USD (Platinum), 20,000 USD (Gold), and 10,000 USD (Visa) in the source problem statement, while this demo frontend shows ₹ figures pending backend confirmation.'
}

function lookupKnowledgeReply(rawMessage, context = {}) {
  const text = rawMessage.toLowerCase().trim()
  const pageKey = resolvePageKey(context.pathname)

  // 1. Refuse sensitive details without echoing them
  if (SENSITIVE_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return 'For your safety, please never share your real PIN, password, OTP, CVV, or full card number with this assistant. I can guide you using general steps without private details.'
  }

  // 2. Greetings / polite closes
  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(text)) {
    const pageMeta = getPageMeta(context.pathname)
    return `Hello! I'm the NIVORA Help Assistant. Since you're on the ${pageMeta.label}, feel free to pick a suggested question below or ask about credit cards, applications, documents, or PIN setup.`
  }

  if (/\b(thank|thanks|bye|goodbye)\b/.test(text)) {
    return 'You are welcome! Open the NIVORA Help Assistant anytime you need help navigating the platform.'
  }

  // 3. Page-aware context shortcuts
  if (text.includes('this page') || text.includes('what should i enter')) {
    if (pageKey === 'apply') {
      return 'Fill out each step carefully: personal & Indian home address details, your employment type (Student, Salaried, Self-Employed, or Not Working), your income details, and review before submitting. Switching employment types keeps what you already typed.'
    }
    if (pageKey === 'pinSetup') {
      return 'Enter and confirm a 4-digit numeric PIN (avoid repeated digits like 0000). This demo screen never saves your PIN in browser storage.'
    }
    if (pageKey === 'signup') {
      return 'Enter your full name, valid email address, 10-digit Indian mobile number (+91), and a strong password to create your account.'
    }
  }

  // 4. Dynamic live session intents (application status & credit limit)
  if (
    text.includes('application status') ||
    text.includes('my status') ||
    text.includes('check my application') ||
    text.includes('track my') ||
    text.includes('where is my application')
  ) {
    return getDynamicStatusReply(context)
  }

  if (
    text.includes('credit limit') ||
    text.includes('available credit') ||
    text.includes('my limit')
  ) {
    return getDynamicCreditLimitReply(context)
  }

  // 5. Match documented knowledge base entries
  for (const entry of KNOWLEDGE_ENTRIES) {
    if (entry.keywords.some((kw) => text.includes(kw))) {
      return entry.answer
    }
  }

  // 6. Strict honest fallback for anything outside the knowledge base
  return HELP_FALLBACK_MESSAGE
}

/**
 * Resolves a customer question using the centralized NIVORA knowledge base.
 */
export async function sendChatMessage(message, context = {}) {
  await delay(380)

  if (!message || !message.trim()) {
    throw new Error('Please type a question before sending.')
  }

  return {
    mode: 'knowledge-base',
    reply: lookupKnowledgeReply(message, context),
  }
}

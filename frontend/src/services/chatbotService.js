import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import { APPLICATION_STATUS_LABELS } from './mock/mockApplicationData'
import { formatCurrency } from '../utils/formatters'

/**
 * NIVORA Customer Support Chatbot Service Adapter
 *
 * CURRENT STATUS: Temporary Demo Mode.
 * The Spring Boot backend currently contains only the starter application class
 * and does NOT provide an AI chatbot endpoint yet.
 *
 * Proposed Spring Boot Contract (to be confirmed with backend team):
 *   Request:  POST <confirmed-chat-endpoint>
 *             { message: string, history: Array<{ role: 'user'|'assistant', text: string }> }
 *   Response: { reply: string, suggestions?: string[] }
 *
 * SECURITY:
 * - Never place LLM/AI API keys in React code or VITE_* env vars.
 * - Never store chat messages, passwords, OTPs, PINs, CVVs, or card numbers
 *   in localStorage, sessionStorage, or console logs.
 */

export const CHATBOT_WELCOME_MESSAGE = `Hello! Welcome to NIVORA.

I'm your virtual banking assistant. I can help you understand our credit cards, application process, eligibility, required documents and other services.

How can I help you today?`

export const CHATBOT_SUGGESTED_QUESTIONS = [
  'What is NIVORA?',
  'How can I apply for a credit card?',
  'What documents are required?',
  'How can I check my application status?',
  'What is a credit limit?',
  'How can I activate my credit card?',
  'How can I set my card PIN?',
  'What should I do if my application needs additional documents?',
  'How can I contact customer support?',
]

const SENSITIVE_PATTERNS = [
  /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, // possible 16-digit card number
  /\b(cvv|cvc)\s*[:=-]?\s*\d{3,4}\b/i,
  /\b(otp|pin|password)\s*[:=-]?\s*\S+/i,
]

function delay(ms = 550) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function matchesAny(text, keywords) {
  return keywords.some((kw) => text.includes(kw))
}

function buildDemoReply(rawMessage, context = {}) {
  const text = rawMessage.toLowerCase().trim()
  const { user, applications = [], cards = [] } = context

  // 1. Refuse sensitive info immediately without echoing it back
  if (SENSITIVE_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return {
      reply:
        'For your safety, please do not share passwords, OTPs, PINs, CVVs, or full card numbers in chat. I never need those details to help you. How else can I assist?',
    }
  }

  // 2. Greetings / polite closes
  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(text)) {
    const first = user?.fullName ? `, ${user.fullName.split(/\s+/)[0]}` : ''
    return {
      reply: `Hello${first}! I can help you with credit card options, applying online, documents, checking your application, credit limits, and PIN setup. What would you like to know?`,
    }
  }

  if (/\b(thank|thanks|bye|goodbye)\b/.test(text)) {
    return {
      reply:
        'You are welcome! Feel free to open this chat anytime if you have another question about NIVORA.',
    }
  }

  // 3. What is NIVORA
  if (matchesAny(text, ['what is nivora', 'about nivora', 'who are you', 'tell me about'])) {
    return {
      reply:
        'NIVORA is a simple, modern credit card application platform designed for India. It helps you apply online, track your application status, check your card details safely, and set your card PIN in one place.',
    }
  }

  // 4. Additional documents / score 50
  if (
    matchesAny(text, [
      'additional document',
      'more document',
      'extra document',
      'score 50',
      'why document',
      'rejected',
    ])
  ) {
    return {
      reply:
        'If your application needs a few more documents (such as at demo score 50), it is NOT rejected. It simply means we need extra proof—like recent salary slips, bank statements, photo ID (Aadhaar/PAN), and address proof—to review it fairly.',
    }
  }

  // 5. Required documents
  if (matchesAny(text, ['document', 'proof', 'paperwork', 'kyc', 'aadhaar', 'pan'])) {
    return {
      reply:
        'Typical documents kept ready for review include:\n• Photo ID proof (such as Aadhaar or PAN card)\n• Address proof matching your home address\n• Income proof (salary slips, bank statement, or business income proof)\n\nDocument upload will turn on once the backend team connects the upload API.',
    }
  }

  // 6. Application status (uses live session context honestly!)
  if (matchesAny(text, ['status', 'track', 'where is my application', 'check my application', 'my app'])) {
    if (!user) {
      return {
        reply:
          'To check your application status, please sign in first and open your Dashboard. From there, click "Track" next to any application number.',
      }
    }
    if (applications.length === 0) {
      return {
        reply:
          'I do not see any saved applications under your account in this demo session yet. You can start one anytime from "Apply for Card".',
      }
    }
    const latest = applications[0]
    const friendlyStatus = APPLICATION_STATUS_LABELS[latest.status] || latest.status
    return {
      reply: `Your latest demo record is ${latest.id} (${latest.product}) with demo status: "${friendlyStatus}". Please note this is temporary demo data — real approval status will come from the backend server once connected.`,
    }
  }

  // 7. How to apply / steps
  if (matchesAny(text, ['apply', 'application process', 'how to get a card', 'steps'])) {
    return {
      reply:
        'Applying takes 4 short steps:\n1. Your details & Indian home address\n2. What you do (Student, Salaried, Self-Employed, or Not Working)\n3. Your income & existing cards\n4. Check your details and send\n\nOpen "Apply for Card" in the menu to get started.',
    }
  }

  // 8. Card tiers & eligibility
  if (matchesAny(text, ['eligib', 'score', 'platinum', 'gold', 'visa', 'which card', 'salary', 'income'])) {
    return {
      reply:
        'In our current demo rules (shown in ₹ INR):\n• Score 500 (yearly income above ₹2,00,000) → Platinum, ₹40,000 limit\n• Score 300 (2 or more existing cards) → Gold, ₹20,000 limit\n• Score 150 (₹50,000 to ₹2,00,000 income) → Visa, ₹10,000 limit\n• Score 50 (below ₹50,000 income) → We need a few more documents (not rejected)\n\nFinal eligibility and limits are always decided by the backend server.',
    }
  }

  // 9. Credit limit
  if (matchesAny(text, ['credit limit', 'spending limit', 'how much can i spend', 'available credit'])) {
    if (cards.length > 0) {
      const card = cards[0]
      return {
        reply: `A credit limit is the maximum amount you can spend using your card. In this demo session, your ${card.name} card shows a limit of ${formatCurrency(card.creditLimit)} with ${formatCurrency(card.availableCredit ?? card.creditLimit)} available.`,
      }
    }
    return {
      reply:
        'A credit limit is the maximum total amount you can spend on your credit card before paying it back. Your exact limit is decided by the backend server after checking your application.',
    }
  }

  // 10. Set PIN
  if (matchesAny(text, ['pin', 'set pin', 'reset pin', 'forgot pin'])) {
    return {
      reply:
        'Go to "My Cards", choose your active card, and click "Set up PIN". Your PIN must be 4 digits and should not repeat the same digit (like 0000). Never share your PIN with anyone — not even in this chat.',
    }
  }

  // 11. Card activation
  if (matchesAny(text, ['activate', 'activation', 'start using my card'])) {
    return {
      reply:
        'Once your card is approved and shows as Active in "My Cards", the first step is setting your 4-digit card PIN using "Set up PIN". In the live version, actual activation is completed securely by the backend server.',
    }
  }

  // 12. Student questions
  if (matchesAny(text, ['student', 'college', 'university', 'studying'])) {
    return {
      reply:
        'Students can apply using our dynamic form! Just pick "Student" under "What do you do?". You can include part-time income, internships, scholarships, or family support — we never assume students have ₹0 income.',
    }
  }

  // 13. Support contact
  if (matchesAny(text, ['contact', 'support', 'helpdesk', 'call', 'email', 'reach you', 'customer care'])) {
    return {
      reply:
        'Official customer support phone numbers and email addresses are not configured in this demo environment yet. Please check with your bank administrator or teammate when the live NIVORA backend goes online.',
    }
  }

  // 14. Clarifying fallback (never invents policies or fees)
  return {
    reply:
      'I want to give you an accurate answer rather than guess. Could you tell me if your question is about applying, required documents, checking your application status, credit limits, card activation, or setting your PIN?',
  }
}

/**
 * Sends a user message to the chatbot adapter.
 * Uses temporary demo mode until a Spring Boot AI endpoint is confirmed.
 */
export async function sendChatMessage(message, history = [], context = {}) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    void history
    throw new Error(
      'No AI chatbot backend endpoint is connected yet. Enable VITE_USE_MOCK_DATA=true to use the temporary demo assistant.',
    )
  }

  await delay(520)

  if (!message || !message.trim()) {
    throw new Error('Please type a question before sending.')
  }

  const result = buildDemoReply(message, context)
  return {
    mode: 'demo',
    reply: result.reply,
  }
}

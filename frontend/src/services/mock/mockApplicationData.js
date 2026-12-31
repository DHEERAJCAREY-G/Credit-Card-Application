/**
 * Synthetic Indian-localized demo applications and card records.
 * Dates strictly follow DD-MM-YYYY. Amounts use Indian Rupees (₹).
 * SECURITY: Never include real card numbers, CVVs, passwords, OTPs, or PINs here.
 */

export const APPLICATION_STATUS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DOCUMENTS_REQUIRED: 'Additional Documents Required',
}

export const APPLICATION_STATUS_LABELS = {
  [APPLICATION_STATUS.PENDING]: 'Waiting to start',
  [APPLICATION_STATUS.UNDER_REVIEW]: 'We are checking your application',
  [APPLICATION_STATUS.APPROVED]: 'Approved',
  [APPLICATION_STATUS.REJECTED]: 'Not approved',
  [APPLICATION_STATUS.DOCUMENTS_REQUIRED]: 'We need a few more documents',
}

export const APPLICATION_STATUS_TONES = {
  [APPLICATION_STATUS.PENDING]: 'neutral',
  [APPLICATION_STATUS.UNDER_REVIEW]: 'accent',
  [APPLICATION_STATUS.APPROVED]: 'success',
  [APPLICATION_STATUS.REJECTED]: 'danger',
  [APPLICATION_STATUS.DOCUMENTS_REQUIRED]: 'warning',
}

export const DEMO_APPLICATIONS = [
  {
    id: 'NV-2026-1042',
    applicantName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    product: 'NIVORA Gold',
    submittedAt: '14-11-2026',
    updatedAt: '17-11-2026',
    status: APPLICATION_STATUS.APPROVED,
    score: 300,
    creditLimit: 20000,
    cardId: 'card-gold-7194',
    summary: 'Approved for NIVORA Gold with a ₹20,000 credit limit based on score 300 (demo data).',
    nextSteps: [
      'Check your masked NIVORA Gold card details in My Cards.',
      'Set your 4-digit card PIN before making your first card payment.',
    ],
    timeline: [
      { label: 'Application received', date: '14-11-2026', state: 'completed', detail: 'Your form was saved with application number NV-2026-1042.' },
      { label: 'We are checking your application', date: '15-11-2026', state: 'completed', detail: 'Your job, income, and card history were checked.' },
      { label: 'Score checked', date: '16-11-2026', state: 'completed', detail: 'Demo score came to 300 (Gold card).' },
      { label: 'Approved', date: '17-11-2026', state: 'completed', detail: 'NIVORA Gold card issued with ₹20,000 credit limit.' },
    ],
  },
  {
    id: 'NV-2026-1187',
    applicantName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    product: 'NIVORA Platinum',
    submittedAt: '18-12-2026',
    updatedAt: '21-12-2026',
    status: APPLICATION_STATUS.UNDER_REVIEW,
    score: null,
    creditLimit: null,
    cardId: null,
    summary: 'We are checking your application and verifying your income details.',
    nextSteps: [
      'You do not need to do anything right now.',
      'We will update this page as soon as checking is complete.',
    ],
    timeline: [
      { label: 'Application received', date: '18-12-2026', state: 'completed', detail: 'Application number NV-2026-1187 saved.' },
      { label: 'We are checking your application', date: '21-12-2026', state: 'active', detail: 'Our team is reviewing your work and income details.' },
      { label: 'Decision', date: 'Coming soon', state: 'upcoming', detail: 'Final card type and limit come from the server.' },
      { label: 'Card ready', date: 'Coming soon', state: 'upcoming', detail: 'Once approved, your card appears in My Cards.' },
    ],
  },
  {
    id: 'NV-2026-1204',
    applicantName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    product: 'Extra Document Check',
    submittedAt: '27-12-2026',
    updatedAt: '29-12-2026',
    status: APPLICATION_STATUS.DOCUMENTS_REQUIRED,
    score: 50,
    creditLimit: null,
    cardId: null,
    summary:
      'A score of 50 does NOT mean your application is rejected. We need a few more documents so we can review it fairly.',
    nextSteps: [
      'Keep your recent salary slips or bank statement ready.',
      'Keep a valid photo ID (like Aadhaar or PAN) and address proof ready.',
      'Document upload will turn on once the backend upload API is connected.',
    ],
    timeline: [
      { label: 'Application received', date: '27-12-2026', state: 'completed', detail: 'Application number NV-2026-1204 received.' },
      { label: 'First check done', date: '28-12-2026', state: 'completed', detail: 'Demo score 50 — sent for a fair manual check.' },
      { label: 'We need a few more documents', date: '29-12-2026', state: 'warning', detail: 'Please keep income and ID proof ready.' },
      { label: 'Final decision', date: 'Waiting for documents', state: 'upcoming', detail: 'We will finish checking once documents are shared.' },
    ],
  },
  {
    id: 'NV-2026-1109',
    applicantName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    product: 'NIVORA Visa',
    submittedAt: '30-12-2026',
    updatedAt: '30-12-2026',
    status: APPLICATION_STATUS.PENDING,
    score: null,
    creditLimit: null,
    cardId: null,
    summary: 'Your application is saved and waiting for our team to start checking it.',
    nextSteps: [
      'Make sure your phone number and home address are correct in your profile.',
      'We will move this to checking soon.',
    ],
    timeline: [
      { label: 'Application received', date: '30-12-2026', state: 'completed', detail: 'Saved in demo mode.' },
      { label: 'Waiting to start', date: 'Current', state: 'active', detail: 'In queue for review.' },
      { label: 'We are checking your application', date: 'Coming soon', state: 'upcoming', detail: 'Work and income check.' },
      { label: 'Decision', date: 'Coming soon', state: 'upcoming', detail: 'Approved card or document request shown here.' },
    ],
  },
  {
    id: 'NV-2026-0988',
    applicantName: 'Aarav Sharma',
    email: 'aarav.sharma@example.in',
    product: 'NIVORA Platinum',
    submittedAt: '02-10-2026',
    updatedAt: '06-10-2026',
    status: APPLICATION_STATUS.REJECTED,
    score: null,
    creditLimit: null,
    cardId: null,
    summary: 'Demo example of an application that could not be approved due to incomplete verification.',
    nextSteps: [
      'Review your contact, address, and income details in your profile.',
      'Remember: a score of 50 alone never rejects your application.',
      'You can submit a new application when your details are updated.',
    ],
    timeline: [
      { label: 'Application received', date: '02-10-2026', state: 'completed', detail: 'Application number NV-2026-0988 received.' },
      { label: 'We are checking your application', date: '04-10-2026', state: 'completed', detail: 'Verification started.' },
      { label: 'Not approved', date: '06-10-2026', state: 'danger', detail: 'Demo status example — verification incomplete.' },
    ],
  },
]

export const DEMO_CREDIT_CARDS = [
  {
    id: 'card-gold-7194',
    cardholderName: 'Aarav Sharma',
    name: 'NIVORA Gold',
    category: 'Gold',
    tier: 'Gold',
    variant: 'gold',
    network: 'MASTERCARD WORLD',
    lastFour: '7194',
    expiry: '08/30',
    creditLimit: 20000,
    availableCredit: 16420,
    status: 'Active',
    pinConfigured: false,
    issuedDate: '17-11-2026',
    billingCycle: '15th of every month',
    rewardTier: '3x Dining & Travel (Demo)',
    applicationId: 'NV-2026-1042',
  },
]

export const TIER_REFERENCE_RULES = [
  {
    score: '500',
    card: 'NIVORA Platinum',
    limit: '₹40,000',
    criteria: 'Yearly income above ₹2,00,000',
    tone: 'accent',
  },
  {
    score: '300',
    card: 'NIVORA Gold',
    limit: '₹20,000',
    criteria: 'Already have 2 or more credit cards',
    tone: 'warning',
  },
  {
    score: '150',
    card: 'NIVORA Visa',
    limit: '₹10,000',
    criteria: 'Yearly income between ₹50,000 and ₹2,00,000',
    tone: 'success',
  },
  {
    score: '50',
    card: 'Extra document check',
    limit: 'After review',
    criteria: 'Yearly income below ₹50,000 (not rejected)',
    tone: 'warning',
  },
]

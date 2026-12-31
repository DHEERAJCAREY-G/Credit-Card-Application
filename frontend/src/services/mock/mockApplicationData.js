/**
 * Synthetic demo applications and credit card records for Milestone 3.
 * SECURITY: Never include real card numbers, CVVs, passwords, or PIN values here.
 */

export const APPLICATION_STATUS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DOCUMENTS_REQUIRED: 'Additional Documents Required',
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
    applicantName: 'Maya Lin',
    email: 'maya.lin@example.com',
    product: 'NIVORA Gold',
    submittedAt: 'Nov 14, 2026',
    updatedAt: 'Nov 17, 2026',
    status: APPLICATION_STATUS.APPROVED,
    score: 300,
    creditLimit: 20000,
    cardId: 'card-gold-7194',
    summary: 'Approved for NIVORA Gold with a $20,000 credit limit based on stored score 300.',
    nextSteps: [
      'Review your masked NIVORA Gold card details in My Cards.',
      'Complete first-time PIN setup securely before your first physical card purchase.',
    ],
    timeline: [
      { label: 'Application Submitted', date: 'Nov 14, 2026', state: 'completed', detail: 'Digital application received and reference ID assigned.' },
      { label: 'Under Review', date: 'Nov 15, 2026', state: 'completed', detail: 'Employment, income, and existing card profile verified.' },
      { label: 'Eligibility Evaluated', date: 'Nov 16, 2026', state: 'completed', detail: 'Demo credit score evaluated at 300 (Gold tier).' },
      { label: 'Approved', date: 'Nov 17, 2026', state: 'completed', detail: 'NIVORA Gold card issued with $20,000 limit.' },
    ],
  },
  {
    id: 'NV-2026-1187',
    applicantName: 'Maya Lin',
    email: 'maya.lin@example.com',
    product: 'NIVORA Platinum',
    submittedAt: 'Dec 18, 2026',
    updatedAt: 'Dec 21, 2026',
    status: APPLICATION_STATUS.UNDER_REVIEW,
    score: null,
    creditLimit: null,
    cardId: null,
    summary: 'Your upgrade inquiry is currently being reviewed for income verification.',
    nextSteps: [
      'No action is required from you right now.',
      'You will receive a status update here once the backend completes eligibility scoring.',
    ],
    timeline: [
      { label: 'Application Submitted', date: 'Dec 18, 2026', state: 'completed', detail: 'Application queued with reference NV-2026-1187.' },
      { label: 'Under Review', date: 'Dec 21, 2026', state: 'active', detail: 'Underwriting team is validating submitted employment details.' },
      { label: 'Eligibility Decision', date: 'Pending', state: 'upcoming', detail: 'Final tier and limit will be determined server-side.' },
      { label: 'Card Issuance', date: 'Pending', state: 'upcoming', detail: 'If approved, your card will appear inside My Cards.' },
    ],
  },
  {
    id: 'NV-2026-1204',
    applicantName: 'Maya Lin',
    email: 'maya.lin@example.com',
    product: 'Additional Document Review',
    submittedAt: 'Dec 27, 2026',
    updatedAt: 'Dec 29, 2026',
    status: APPLICATION_STATUS.DOCUMENTS_REQUIRED,
    score: 50,
    creditLimit: null,
    cardId: null,
    summary:
      'Score 50 is NOT an automatic rejection. Supplemental verification documents are requested to continue your manual review.',
    nextSteps: [
      'Prepare recent proof of income (pay stubs or bank statements).',
      'Provide a valid government-issued photo ID and proof of residential address.',
      'Upload functionality will connect once the Spring Boot document API is available.',
    ],
    timeline: [
      { label: 'Application Submitted', date: 'Dec 27, 2026', state: 'completed', detail: 'Application received with reference NV-2026-1204.' },
      { label: 'Initial Screening', date: 'Dec 28, 2026', state: 'completed', detail: 'Demo score evaluated at 50 — routed to fair manual review.' },
      { label: 'Additional Documents Required', date: 'Dec 29, 2026', state: 'warning', detail: 'Supplemental income and identity verification requested.' },
      { label: 'Final Decision', date: 'Pending documents', state: 'upcoming', detail: 'Our review team will finalize eligibility after verification.' },
    ],
  },
  {
    id: 'NV-2026-1109',
    applicantName: 'Maya Lin',
    email: 'maya.lin@example.com',
    product: 'NIVORA Visa',
    submittedAt: 'Dec 30, 2026',
    updatedAt: 'Dec 30, 2026',
    status: APPLICATION_STATUS.PENDING,
    score: null,
    creditLimit: null,
    cardId: null,
    summary: 'Your application has been received and is queued for initial verification.',
    nextSteps: [
      'Keep your contact details up to date in your profile.',
      'Status will automatically transition to Under Review once processing begins.',
    ],
    timeline: [
      { label: 'Application Submitted', date: 'Dec 30, 2026', state: 'completed', detail: 'Application submitted successfully in demo mode.' },
      { label: 'Pending Review Queue', date: 'Current', state: 'active', detail: 'Awaiting assignment to an eligibility reviewer.' },
      { label: 'Under Review', date: 'Pending', state: 'upcoming', detail: 'Verification of financial and employment information.' },
      { label: 'Decision', date: 'Pending', state: 'upcoming', detail: 'Approved tier or document request will appear here.' },
    ],
  },
  {
    id: 'NV-2026-0988',
    applicantName: 'Maya Lin',
    email: 'maya.lin@example.com',
    product: 'NIVORA Platinum',
    submittedAt: 'Oct 02, 2026',
    updatedAt: 'Oct 06, 2026',
    status: APPLICATION_STATUS.REJECTED,
    score: null,
    creditLimit: null,
    cardId: null,
    summary:
      'Synthetic demo example of a declined application due to incomplete verification during review.',
    nextSteps: [
      'Review your personal, employment, and financial details inside your profile.',
      'Note: A score of 50 alone never triggers rejection; it routes to document review.',
      'You may submit a fresh application once updated details are ready.',
    ],
    timeline: [
      { label: 'Application Submitted', date: 'Oct 02, 2026', state: 'completed', detail: 'Application received with reference NV-2026-0988.' },
      { label: 'Under Review', date: 'Oct 04, 2026', state: 'completed', detail: 'Verification checks initiated.' },
      { label: 'Rejected', date: 'Oct 06, 2026', state: 'danger', detail: 'Demo status example — declined following incomplete verification.' },
    ],
  },
]

export const DEMO_CREDIT_CARDS = [
  {
    id: 'card-gold-7194',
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
    issuedDate: 'Nov 17, 2026',
    billingCycle: '15th of each month',
    rewardTier: '3x Dining & Travel (Demo)',
    applicationId: 'NV-2026-1042',
  },
]

export const TIER_REFERENCE_RULES = [
  {
    score: '500',
    card: 'NIVORA Platinum',
    limit: '$40,000',
    criteria: 'Annual salary above $200,000',
    tone: 'accent',
  },
  {
    score: '300',
    card: 'NIVORA Gold',
    limit: '$20,000',
    criteria: 'Two or more existing credit cards',
    tone: 'warning',
  },
  {
    score: '150',
    card: 'NIVORA Visa',
    limit: '$10,000',
    criteria: 'Annual salary between $50,000 and $200,000',
    tone: 'success',
  },
  {
    score: '50',
    card: 'Document Review',
    limit: 'Pending review',
    criteria: 'Annual salary below $50,000 (not auto-rejected)',
    tone: 'warning',
  },
]

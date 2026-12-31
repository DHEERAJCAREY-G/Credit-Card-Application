export const BRAND = {
  name: 'NIVORA',
  tagline: 'Intelligent Credit. Elevated Banking.',
  description:
    'A modern credit card application platform delivering transparent eligibility assessments, instant status visibility, and bank-grade protection.',
}

export const ROUTES = {
  HOME: '/',
  SIGNUP: '/signup',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  APPLY: '/apply',
  APPLY_SUCCESS: '/apply/success/:id',
  APPLICATION_STATUS: '/applications/:id',
  CARDS: '/cards',
  CARD_PIN_SETUP: '/cards/:id/setup-pin',
  PROFILE: '/profile',
}

/**
 * Card product catalog aligned strictly with project business rules.
 * Final eligibility and credit scoring are always determined by the backend.
 */
export const CARD_PRODUCTS = [
  {
    id: 'platinum',
    name: 'NIVORA Platinum',
    tier: 'Platinum',
    scoreLabel: 'Score 500',
    limitAmount: 40000,
    limitDisplay: '$40,000',
    eligibilityNote: 'Typically for annual income above $200,000',
    tagline: 'Flagship metal card built for global spending power.',
    featured: true,
    accent: 'platinum',
    network: 'VISA SIGNATURE',
    sampleLastFour: '4829',
    benefits: [
      'Credit limit up to $40,000',
      'Priority application review and onboarding',
      'Enhanced global fraud monitoring & zero liability',
      'Dedicated digital concierge & instant card controls',
    ],
  },
  {
    id: 'gold',
    name: 'NIVORA Gold',
    tier: 'Gold',
    scoreLabel: 'Score 300',
    limitAmount: 20000,
    limitDisplay: '$20,000',
    eligibilityNote: 'Typically for applicants with 2+ existing credit cards',
    tagline: 'Balanced flexibility designed for experienced cardholders.',
    featured: false,
    accent: 'gold',
    network: 'MASTERCARD WORLD',
    sampleLastFour: '7194',
    benefits: [
      'Credit limit up to $20,000',
      'Recognizes established multi-card credit history',
      'Real-time spend notifications and PIN controls',
      'Transparent terms with clear monthly visibility',
    ],
  },
  {
    id: 'visa',
    name: 'NIVORA Visa',
    tier: 'Visa',
    scoreLabel: 'Score 150',
    limitAmount: 10000,
    limitDisplay: '$10,000',
    eligibilityNote: 'Typically for annual income between $50,000 and $200,000',
    tagline: 'Everyday intelligent credit with seamless digital banking.',
    featured: false,
    accent: 'visa',
    network: 'VISA',
    sampleLastFour: '3052',
    benefits: [
      'Credit limit up to $10,000',
      'Fast digital application and live status timeline',
      'Built-in security alerts and first-time PIN setup',
      'Pathway to future credit tier reviews',
    ],
  },
]

export const DOCUMENT_REVIEW_INFO = {
  scoreLabel: 'Score 50',
  title: 'Additional Document Review',
  description:
    'Applicants with an annual income below $50,000 are not automatically declined. Instead, NIVORA invites supplemental documentation so our team can complete a fair, thorough review.',
}

export const LANDING_BENEFITS = [
  {
    id: 'transparent-decisions',
    icon: 'Compass',
    title: 'Transparent eligibility',
    description:
      'Understand how your credit score tier aligns with Platinum, Gold, Visa, or guided document review — zero opaque guesswork.',
  },
  {
    id: 'guided-application',
    icon: 'Layers',
    title: 'Guided multi-step flow',
    description:
      'Complete personal, employment, income, and existing card details in structured steps with instant inline validation.',
  },
  {
    id: 'live-tracking',
    icon: 'Activity',
    title: 'Real-time status timeline',
    description:
      'Track every stage from submission to card approval, with clear next steps whenever additional documents are requested.',
  },
  {
    id: 'safe-card-controls',
    icon: 'ShieldCheck',
    title: 'Protected card & PIN setup',
    description:
      'View approved cards with masked details and complete first-time PIN setup through a hardened, zero-exposure interface.',
  },
]

export const APPLICATION_STEPS = [
  {
    step: '01',
    title: 'Create your account',
    description:
      'Sign up securely in under a minute to save your application progress and access your customer dashboard.',
  },
  {
    step: '02',
    title: 'Submit your profile',
    description:
      'Provide personal, contact, employment, annual income, and existing card information in our guided application.',
  },
  {
    step: '03',
    title: 'Eligibility assessment',
    description:
      'Your stored credit profile and financial details are evaluated to determine your matched tier or document review step.',
  },
  {
    step: '04',
    title: 'Receive card & set PIN',
    description:
      'Track status live, view your approved credit limit, and configure your first-time PIN securely when ready.',
  },
]

export const TRUST_PILLARS = [
  {
    id: 'encryption',
    icon: 'Lock',
    title: 'Encrypted in transit',
    description:
      'Every credential, application detail, and PIN setup flow is designed to travel strictly over HTTPS with zero plaintext logging.',
  },
  {
    id: 'masked-data',
    icon: 'EyeOff',
    title: 'Safe masked presentation',
    description:
      'Sensitive identifiers and card numbers are always masked in the interface to minimize accidental shoulder-surfing exposure.',
  },
  {
    id: 'fair-review',
    icon: 'Scale',
    title: 'Fair manual review path',
    description:
      'A score of 50 never triggers an automatic rejection — applicants receive clear instructions for supplemental verification.',
  },
]

export const BRAND = {
  name: 'NIVORA',
  tagline: 'Intelligent Credit. Elevated Banking.',
  description:
    'A simple and secure credit card platform built for India. Apply online, track your application, and manage your cards in one place.',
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

export const SECURITY_QUESTION_OPTIONS = [
  { value: 'FIRST_PET', label: 'What was the name of your first pet?' },
  { value: 'FAVORITE_BOOK', label: 'What is your favorite book?' },
  { value: 'CHILDHOOD_NICKNAME', label: 'What was your childhood nickname?' },
  { value: 'FAVORITE_TEACHER', label: 'Who was your favorite teacher?' },
]

export const SECURITY_QUESTION_LABELS = Object.fromEntries(
  SECURITY_QUESTION_OPTIONS.map((item) => [item.value, item.label]),
)

export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'PAN', label: 'PAN Card' },
  { value: 'AADHAAR', label: 'Aadhaar Card' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'DRIVING_LICENSE', label: 'Driving License' },
  { value: 'NATIONAL_ID', label: 'National ID' },
]

/**
 * Card product catalog aligned strictly with existing project numeric rules.
 * Currency symbol localized to ₹ (INR); final thresholds and limits must be
 * confirmed with the Spring Boot backend team before production launch.
 */
export const CARD_PRODUCTS = [
  {
    id: 'platinum',
    name: 'NIVORA Platinum',
    tier: 'Platinum',
    scoreLabel: 'Score 500',
    limitAmount: 40000,
    limitDisplay: '₹40,000',
    eligibilityNote: 'Typically for yearly income above ₹2,00,000 (demo estimate)',
    tagline: 'Our top card with a higher spending limit and priority support.',
    featured: true,
    accent: 'platinum',
    network: 'VISA SIGNATURE',
    sampleLastFour: '4829',
    benefits: [
      'Credit limit up to ₹40,000',
      'Faster application review and onboarding',
      'Round-the-clock safety alerts against unusual spending',
      'Simple card controls and quick PIN setup',
    ],
  },
  {
    id: 'gold',
    name: 'NIVORA Gold',
    tier: 'Gold',
    scoreLabel: 'Score 300',
    limitAmount: 20000,
    limitDisplay: '₹20,000',
    eligibilityNote: 'Typically if you already hold 2 or more credit cards (demo estimate)',
    tagline: 'Smart everyday flexibility for experienced cardholders.',
    featured: false,
    accent: 'gold',
    network: 'MASTERCARD WORLD',
    sampleLastFour: '7194',
    benefits: [
      'Credit limit up to ₹20,000',
      'Values your existing credit card history',
      'Instant spending alerts and easy PIN setup',
      'Clear monthly summary with no confusing jargon',
    ],
  },
  {
    id: 'visa',
    name: 'NIVORA Visa',
    tier: 'Visa',
    scoreLabel: 'Score 150',
    limitAmount: 10000,
    limitDisplay: '₹10,000',
    eligibilityNote: 'Typically for yearly income between ₹50,000 and ₹2,00,000 (demo estimate)',
    tagline: 'A reliable starter card for simple, everyday payments.',
    featured: false,
    accent: 'visa',
    network: 'VISA',
    sampleLastFour: '3052',
    benefits: [
      'Credit limit up to ₹10,000',
      'Quick online application with live status updates',
      'Safety alerts and private first-time PIN setup',
      'Room to review your card tier as your income grows',
    ],
  },
]

export const DOCUMENT_REVIEW_INFO = {
  scoreLabel: 'Score 50',
  title: 'We need a few more documents',
  description:
    'If your yearly income is below ₹50,000, your application is not automatically rejected. Instead, we ask for a few extra documents so our team can take a fair, careful look.',
}

export const LANDING_BENEFITS = [
  {
    id: 'transparent-decisions',
    icon: 'Compass',
    title: 'Clear eligibility',
    description:
      'See how your profile matches Platinum, Gold, Visa, or a simple document check — with no hidden surprises.',
  },
  {
    id: 'guided-application',
    icon: 'Layers',
    title: 'Easy step-by-step form',
    description:
      'Fill in your details in short steps that adapt to whether you are a student, salaried, self-employed, or unemployed.',
  },
  {
    id: 'live-tracking',
    icon: 'Activity',
    title: 'Live application updates',
    description:
      'Check what stage your application is in anytime, with clear next steps if we need a few more documents.',
  },
  {
    id: 'safe-card-controls',
    icon: 'ShieldCheck',
    title: 'Safe card & PIN setup',
    description:
      'Your card number stays hidden for safety, and your first-time PIN setup is private and easy to complete.',
  },
]

export const APPLICATION_STEPS = [
  {
    step: '01',
    title: 'Create your account',
    description:
      'Sign up in less than a minute so your progress stays saved in your personal dashboard.',
  },
  {
    step: '02',
    title: 'Share your details',
    description:
      'Tell us your contact info, what you do, and your income in our short guided form.',
  },
  {
    step: '03',
    title: 'We check your application',
    description:
      'Your profile is checked to match the right card tier or request a few extra documents if needed.',
  },
  {
    step: '04',
    title: 'Get your card & set PIN',
    description:
      'Track your status, view your credit limit in ₹, and set up your card PIN safely.',
  },
]

export const TRUST_PILLARS = [
  {
    id: 'encryption',
    icon: 'Lock',
    title: 'Built for privacy',
    description:
      'Passwords, OTPs, and PINs are never saved in your browser or shown in logs.',
  },
  {
    id: 'masked-data',
    icon: 'EyeOff',
    title: 'Hidden card details',
    description:
      'Only the last 4 digits of your card are shown on screen so your details stay safe around others.',
  },
  {
    id: 'fair-review',
    icon: 'Scale',
    title: 'Fair document check',
    description:
      'A score of 50 never means automatic rejection. You get clear steps to share a few extra documents for review.',
  },
]

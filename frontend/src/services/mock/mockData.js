/**
 * Synthetic demo datasets strictly separated from UI and API services.
 * All names, emails, card digits, and financial figures are fictional.
 */

export const DEMO_CUSTOMER = {
  id: 'demo-user-001',
  fullName: 'Maya Lin',
  email: 'maya.lin@example.com',
  mobile: '+1 (415) 555-0194',
  addressLine: '480 Market Street, Apt 12B',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94105',
  country: 'United States',
  employmentStatus: 'salaried',
  employerName: 'Northstar Systems Inc.',
  jobTitle: 'Senior Product Analyst',
  annualIncome: 138000,
  memberSince: 'March 2025',
  isDemoAccount: true,
}

export const DEMO_DASHBOARD_SUMMARY = {
  isSynthetic: true,
  creditScore: {
    value: 300,
    max: 500,
    tier: 'Gold',
    category: 'Established Credit',
    explanation:
      'Synthetic demo score reflecting an applicant with 2+ existing credit cards. In production, this value comes exclusively from the backend service.',
    lastUpdated: 'Demo snapshot · Dec 2026',
  },
  applicationStats: {
    total: 3,
    approved: 1,
    pending: 2,
    rejected: 0,
  },
  approvedCards: [
    {
      id: 'card-gold-7194',
      name: 'NIVORA Gold',
      tier: 'Gold',
      variant: 'gold',
      network: 'MASTERCARD WORLD',
      lastFour: '7194',
      expiry: '08/30',
      creditLimit: 20000,
      status: 'Active',
      pinConfigured: true,
    },
  ],
  applications: [
    {
      id: 'NV-2026-1042',
      product: 'NIVORA Gold',
      status: 'Approved',
      tone: 'success',
      submittedAt: 'Nov 14, 2026',
      note: 'Limit approved at $20,000 based on stored score 300.',
    },
    {
      id: 'NV-2026-1187',
      product: 'NIVORA Platinum',
      status: 'Under Review',
      tone: 'accent',
      submittedAt: 'Dec 18, 2026',
      note: 'Queued for income verification.',
    },
    {
      id: 'NV-2026-1204',
      product: 'Document Review',
      status: 'Documents Requested',
      tone: 'warning',
      submittedAt: 'Dec 27, 2026',
      note: 'Score 50 triggers additional document review, never automatic rejection.',
    },
  ],
  recentActivity: [
    {
      id: 'act-1',
      type: 'application',
      title: 'Documents requested for application NV-2026-1204',
      description: 'Upload supplemental verification to continue manual review.',
      timestamp: '2 days ago',
      tone: 'warning',
    },
    {
      id: 'act-2',
      type: 'card',
      title: 'NIVORA Gold card (•••• 7194) is active',
      description: 'Approved credit limit set to $20,000.',
      timestamp: '1 week ago',
      tone: 'success',
    },
    {
      id: 'act-3',
      type: 'application',
      title: 'Application NV-2026-1187 submitted',
      description: 'Your upgrade inquiry is now in standard verification.',
      timestamp: '13 days ago',
      tone: 'accent',
    },
    {
      id: 'act-4',
      type: 'account',
      title: 'Profile security preferences confirmed',
      description: 'Masked card presentation and login alerts enabled.',
      timestamp: '3 weeks ago',
      tone: 'neutral',
    },
  ],
}

export const EMPTY_DASHBOARD_SUMMARY = {
  isSynthetic: true,
  creditScore: {
    value: null,
    max: 500,
    tier: 'Pending',
    category: 'Not Evaluated Yet',
    explanation:
      'Submit your first credit card application to receive a backend-evaluated score and matched card tier.',
    lastUpdated: 'Awaiting first application',
  },
  applicationStats: {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  },
  approvedCards: [],
  applications: [],
  recentActivity: [],
}

export const EMPLOYMENT_OPTIONS = [
  { value: 'salaried', label: 'Salaried Employee' },
  { value: 'self-employed', label: 'Self-Employed / Business Owner' },
  { value: 'contractor', label: 'Independent Contractor' },
  { value: 'student', label: 'Student' },
  { value: 'retired', label: 'Retired' },
  { value: 'other', label: 'Other' },
]

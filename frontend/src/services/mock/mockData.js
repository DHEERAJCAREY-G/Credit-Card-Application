/**
 * Synthetic Indian demo datasets strictly separated from UI and API services.
 * All names, emails, phone numbers, addresses, and card digits are fictional.
 */

export const DEMO_CUSTOMER = {
  id: 'demo-user-001',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@example.in',
  mobile: '+91 98765 43210',
  houseFlatNumber: 'Flat 402, Lotus Residency',
  streetArea: '100 Feet Road, Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pinCode: '560038',
  country: 'India',
  employmentStatus: 'salaried',
  employerName: 'Infosys FinTech Labs (Demo)',
  jobTitle: 'Senior Product Analyst',
  annualIncome: 150000,
  memberSince: 'March 2025',
  isDemoAccount: true,
}

export const EMPLOYMENT_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'salaried', label: 'Salaried Employee' },
  { value: 'self-employed', label: 'Self-Employed / Business Owner' },
  { value: 'unemployed', label: 'Currently Not Working' },
]

/**
 * Centralized, maintainable knowledge base for the NIVORA Help Assistant.
 *
 * Strictly grounded in:
 * 1. The hackathon problem statement rules (credit score, card tiers, PIN setup).
 * 2. Existing NIVORA website features and routes.
 * 3. Approved live session application/card context (never inventing approvals).
 *
 * IMPORTANT CURRENCY NOTE:
 * The source hackathon problem statement lists USD thresholds and limits
 * ($200,000 / $50,000 salaries; $40,000 / $20,000 / $10,000 limits), whereas
 * the current NIVORA demo frontend displays INR (₹) figures using the same
 * numbers without any exchange-rate conversion. Do not invent FX conversions.
 */

export const HELP_WELCOME_MESSAGE = `Hello! Welcome to NIVORA.

I'm your NIVORA Help Assistant.
I can help you understand our credit cards,
application process, eligibility and website features.

How can I help you today?`

export const HELP_FALLBACK_MESSAGE =
  "I'm sorry, I don't have confirmed information about that. Please contact the NIVORA support team."

export const PAGE_CONTEXT_META = {
  home: {
    label: 'Home Page',
    suggestions: [
      'What is NIVORA?',
      'How do I apply for a credit card?',
      'How does credit scoring work?',
      'Which credit cards are available?',
    ],
  },
  signup: {
    label: 'Create Account',
    suggestions: [
      'How do I create an account?',
      'Why is my mobile number invalid?',
      'What information should I provide?',
      'Is my password stored in the browser?',
    ],
  },
  login: {
    label: 'Sign In',
    suggestions: [
      'How do I log in?',
      'What if I forget my password?',
      'Can I try the demo account?',
    ],
  },
  passwordReset: {
    label: 'Password Help',
    suggestions: [
      'What if I forget my password?',
      'How do I create a strong password?',
      'How do I log in?',
    ],
  },
  apply: {
    label: 'Credit Card Application',
    suggestions: [
      'What should I enter in this field?',
      'What does employment type mean?',
      'Why do you need my yearly income?',
      'Which documents are required?',
    ],
  },
  applySuccess: {
    label: 'Application Submitted',
    suggestions: [
      'What happens after I submit?',
      'How do I check my application status?',
      'What does Additional Documents Required mean?',
    ],
  },
  dashboard: {
    label: 'Dashboard',
    suggestions: [
      'What does my application status mean?',
      'Where can I see my card?',
      'How does credit scoring work?',
      'How do I apply for a credit card?',
    ],
  },
  tracking: {
    label: 'Application Tracking',
    suggestions: [
      'What does Under Review mean?',
      'What does Additional Documents Required mean?',
      'What does my application status mean?',
      'Why is score 50 not rejected?',
    ],
  },
  cards: {
    label: 'My Cards',
    suggestions: [
      'What is my credit limit?',
      'What is a Platinum card?',
      'How can I set my PIN?',
      'How do I flip the 3D card?',
    ],
  },
  pinSetup: {
    label: 'First-Time PIN Setup',
    suggestions: [
      'How can I set my PIN?',
      'What is needed for first-time PIN setup?',
      'Is it safe to type my PIN here?',
    ],
  },
  profile: {
    label: 'My Profile',
    suggestions: [
      'What information should I provide?',
      'Why is my mobile number invalid?',
      'Why do you need my yearly income?',
    ],
  },
}

export function resolvePageKey(pathname = '/') {
  if (pathname.startsWith('/signup')) return 'signup'
  if (pathname.startsWith('/login')) return 'login'
  if (pathname.startsWith('/forgot-password') || pathname.startsWith('/reset-password')) {
    return 'passwordReset'
  }
  if (pathname.startsWith('/apply/success/')) return 'applySuccess'
  if (pathname.startsWith('/apply')) return 'apply'
  if (pathname.startsWith('/applications/')) return 'tracking'
  if (pathname.startsWith('/cards/') && pathname.endsWith('/setup-pin')) return 'pinSetup'
  if (pathname.startsWith('/cards')) return 'cards'
  if (pathname.startsWith('/dashboard')) return 'dashboard'
  if (pathname.startsWith('/profile')) return 'profile'
  return 'home'
}

export function getPageMeta(pathname = '/') {
  return PAGE_CONTEXT_META[resolvePageKey(pathname)] || PAGE_CONTEXT_META.home
}

export const KNOWLEDGE_ENTRIES = [
  {
    id: 'what-is-nivora',
    keywords: ['what is nivora', 'about nivora', 'who are you', 'tell me about nivora'],
    answer:
      'NIVORA is a modern credit card application platform. You can create an account, apply online in 4 short steps, check your application progress, view masked card details, and complete the first-time PIN setup flow.',
  },
  {
    id: 'signup-help',
    keywords: ['create an account', 'how do i sign up', 'signup', 'register', 'new account'],
    answer:
      'On the Sign Up page, enter your full name, email address, 10-digit Indian mobile number (+91), and a strong password (8+ characters with an uppercase letter, a number, and a symbol). Confirm your password and click "Create account".',
  },
  {
    id: 'mobile-validation',
    keywords: ['mobile number invalid', 'phone invalid', 'phone number', 'mobile number', '+91'],
    answer:
      'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9. You may include +91 or a leading 0 (for example, +91 98765 43210).',
  },
  {
    id: 'login-help',
    keywords: ['how do i log in', 'sign in', 'login help', 'log into'],
    answer:
      'Enter your registered email address and password (at least 8 characters) on the Sign In page. While the backend is not connected yet, you can also use the "Continue with synthetic demo profile" button to explore the dashboard.',
  },
  {
    id: 'forgot-password',
    keywords: ['forget my password', 'forgot password', 'reset password', 'lost password'],
    answer:
      'Click "Forgot password?" on the Sign In page and enter your email address. Note: in demo mode, no real email is sent because the Spring Boot email service is not connected yet, though you can preview the Reset Password screen.',
  },
  {
    id: 'strong-password',
    keywords: ['strong password', 'password rule', 'password requirement', 'stored in the browser'],
    answer:
      'A strong password uses at least 8 characters, one uppercase letter, one number, and one symbol (like @ or #). NIVORA never stores passwords, PINs, OTPs, or CVVs in browser storage.',
  },
  {
    id: 'how-to-apply',
    keywords: ['how do i apply', 'how can i apply', 'apply for a credit card', 'application process', 'steps to apply'],
    answer:
      'To apply, open "Apply for Card" and complete 4 steps:\n1. Basic personal & home address details\n2. Employment information (Student, Salaried, Self-Employed, or Currently Not Working)\n3. Income, monthly payments, and existing credit cards\n4. Check your summary and submit.',
  },
  {
    id: 'what-info-needed',
    keywords: ['what information should i provide', 'what information is needed', 'what should i enter'],
    answer:
      'Applications use basic personal information, Indian home address (with 6-digit PIN code), employment details, income details, existing credit card count, and—per the problem statement—identity document type and ID number once backend submission is connected.',
  },
  {
    id: 'employment-type',
    keywords: ['employment type', 'what do you do', 'student', 'self-employed', 'salaried', 'unemployed'],
    answer:
      'Employment type shows only the questions that fit you:\n• Student: college, course, year, graduation year & optional income sources\n• Salaried: company, title, start date, yearly salary, experience & pay schedule\n• Self-Employed: business name, type, registration, years & yearly income\n• Currently Not Working: status, other income & support details\n\nStudents are never assumed to have zero income.',
  },
  {
    id: 'why-income',
    keywords: ['why do you need my yearly income', 'yearly income', 'annual salary', 'why income'],
    answer:
      'Yearly income helps calculate your credit score estimate and match a suitable card limit when no existing credit score is already stored. Final eligibility and limits are always determined by the backend.',
  },
  {
    id: 'required-documents',
    keywords: ['which documents', 'what documents', 'documents are required', 'identity document', 'kyc'],
    answer:
      'You need basic identity document information (document type and ID number) during application. If your application needs a few more documents for review, keep income proof (salary slips or bank statements), photo ID, and address proof ready. Document upload connects once the backend API is available.',
  },
  {
    id: 'credit-scoring',
    keywords: ['credit score', 'credit scoring', 'how scoring works', 'score 500', 'score 300', 'score 150'],
    answer:
      'Documented credit score rules:\n• Existing credit score: used first if available\n• 2 or more existing credit cards: score 300\n• Annual salary above 200,000 USD*: score 500\n• Annual salary 50,000 to 200,000 USD*: score 150\n• Annual salary below 50,000 USD*: score 50\n\n*Currency note: The problem statement lists USD thresholds, while this demo app displays ₹ figures without FX conversion. Final INR rules must be confirmed by the backend team.',
  },
  {
    id: 'card-tiers',
    keywords: ['card approval', 'platinum card', 'gold card', 'visa card', 'which cards', 'available cards', 'card tiers'],
    answer:
      'Documented card mapping:\n• Score 500: Platinum card (40,000 USD limit in problem statement*)\n• Score 300: Gold card (20,000 USD limit in problem statement*)\n• Score 150: Visa card (10,000 USD limit in problem statement*)\n• Score 50: Additional documents required (NOT automatic rejection)\n\n*This frontend shows ₹40,000 / ₹20,000 / ₹10,000 in demo mode without inventing exchange rates. Backend confirms final INR limits.',
  },
  {
    id: 'additional-documents',
    keywords: ['additional documents', 'more documents', 'score 50', 'not rejected', 'extra document'],
    answer:
      '"We need a few more documents" (score 50) does NOT mean your application is rejected. It means our team needs extra verification documents to review your application fairly before making a final decision.',
  },
  {
    id: 'under-review',
    keywords: ['under review', 'checking my application', 'after i submit', 'pending'],
    answer:
      '"Pending" means your application is saved and waiting to be picked up. "Under Review" (We are checking your application) means your details are being verified before a final decision is shown.',
  },
  {
    id: 'pin-setup',
    keywords: ['set my pin', 'set pin', 'first-time pin', 'pin setup', 'card pin', 'change pin'],
    answer:
      'Per the problem statement, first-time PIN setup requires validating:\n• Credit card information\n• First-time PIN\n• Identity document ID used during application\n• New PIN & confirmation PIN\n\nThe backend must validate and update the PIN securely. In this demo UI, enter and confirm a 4-digit PIN on the card\'s Setup PIN page — it is never saved in the browser or logs.',
  },
  {
    id: 'pin-safety',
    keywords: ['safe to type my pin', 'share pin', 'is pin stored', 'cvv', 'otp'],
    answer:
      'Never share your real PIN, password, OTP, or CVV in chat. On the demo PIN Setup screen, values stay masked in temporary memory only and are cleared immediately on submit.',
  },
  {
    id: 'flip-card',
    keywords: ['flip', 'rotate', '3d card', 'back of the card'],
    answer:
      'Move your mouse or drag left/right across the card to rotate it in 3D. Use the "Flip card" button (or double-click the card) to view the front and back safely. No real CVV or full card number is ever shown.',
  },
  {
    id: 'where-card',
    keywords: ['where can i see my card', 'find my card', 'my cards page'],
    answer:
      'Open "My Cards" from the left menu (or click "View My Cards" on your Dashboard) to see your masked approved cards, credit limit, available credit, and PIN setup button.',
  },
]

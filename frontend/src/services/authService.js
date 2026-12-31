import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import { DEMO_CUSTOMER } from './mock/mockData'

/**
 * Storage keys for non-sensitive demo session profile only.
 * Passwords, hashes, PINs, and auth secrets are NEVER persisted client-side.
 */
const SESSION_KEY = 'nivora_demo_session'

function delay(ms = 550) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function getStorage(rememberMe) {
  if (typeof window === 'undefined') return null
  return rememberMe ? window.localStorage : window.sessionStorage
}

function clearStoredSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(SESSION_KEY)
  window.sessionStorage.removeItem(SESSION_KEY)
}

function saveNonSensitiveSession(user, rememberMe = false) {
  if (typeof window === 'undefined') return
  clearStoredSession()
  const storage = getStorage(rememberMe)
  if (!storage) return
  storage.setItem(
    SESSION_KEY,
    JSON.stringify({
      user,
      rememberMe: Boolean(rememberMe),
    }),
  )
}

export function getStoredSession() {
  if (typeof window === 'undefined') return null

  const raw =
    window.sessionStorage.getItem(SESSION_KEY) ||
    window.localStorage.getItem(SESSION_KEY)

  if (!raw) return null

  try {
    const parsed = JSON.parse(raw)
    if (!parsed?.user?.email) {
      clearStoredSession()
      return null
    }
    return parsed
  } catch {
    clearStoredSession()
    return null
  }
}

function toStableDemoUserId(email = '') {
  const slug = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `user-${slug || 'guest'}`
}

/**
 * Registers a new customer account.
 * Future Spring Boot integration: invoke apiClient once the signup contract is confirmed.
 */
export async function signup({ fullName, email, mobile }) {
  if (!APP_CONFIG.useMockData) {
    throw new Error(
      'Backend signup endpoint contract is not configured yet. Enable VITE_USE_MOCK_DATA=true for demo mode.',
    )
    // Future: return apiClient.post('<confirmed-signup-endpoint>', payload)
  }

  await delay(650)

  const normalizedEmail = email.trim().toLowerCase()
  const newUser = {
    id:
      normalizedEmail === DEMO_CUSTOMER.email
        ? DEMO_CUSTOMER.id
        : toStableDemoUserId(normalizedEmail),
    fullName: fullName.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    employmentStatus: '',
    employerName: '',
    jobTitle: '',
    annualIncome: '',
    memberSince: new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
    isDemoAccount: false,
  }

  // Note: password is intentionally discarded after validation in mock mode.
  saveNonSensitiveSession(newUser, false)
  return newUser
}

/**
 * Authenticates an existing customer.
 * In mock mode, accepts any valid email + password format and returns a non-sensitive profile.
 * Future Spring Boot integration: replace with apiClient call once login contract is confirmed.
 */
export async function login({ email, rememberMe = false, useDemoProfile = false }) {
  if (!APP_CONFIG.useMockData) {
    throw new Error(
      'Backend login endpoint contract is not configured yet. Enable VITE_USE_MOCK_DATA=true for demo mode.',
    )
    // Future: return apiClient.post('<confirmed-login-endpoint>', payload)
  }

  await delay(600)

  const normalizedEmail = email.trim().toLowerCase()
  const isDemoMatch = useDemoProfile || normalizedEmail === DEMO_CUSTOMER.email

  const user = isDemoMatch
    ? { ...DEMO_CUSTOMER }
    : {
        id: toStableDemoUserId(normalizedEmail),
        fullName: normalizedEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (char) => char.toUpperCase()),
        email: normalizedEmail,
        mobile: '',
        addressLine: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        employmentStatus: '',
        employerName: '',
        jobTitle: '',
        annualIncome: '',
        memberSince: new Date().toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        }),
        isDemoAccount: false,
      }

  saveNonSensitiveSession(user, rememberMe)
  return user
}

/**
 * Clears active session state.
 */
export async function logout() {
  if (!APP_CONFIG.useMockData) {
    // Future: await apiClient.post('<confirmed-logout-endpoint>')
    void apiClient
  }

  await delay(150)
  clearStoredSession()
}

/**
 * Requests a password reset.
 * Explicitly returns simulated: true in mock mode so UI never claims an email was sent.
 */
export async function requestPasswordReset({ email }) {
  if (!APP_CONFIG.useMockData) {
    throw new Error(
      'Backend password reset endpoint contract is not configured yet.',
    )
  }

  await delay(550)
  return {
    simulated: true,
    email: email.trim().toLowerCase(),
  }
}

/**
 * Submits a new password in the reset flow.
 */
export async function resetPassword() {
  if (!APP_CONFIG.useMockData) {
    throw new Error(
      'Backend reset password endpoint contract is not configured yet.',
    )
  }

  await delay(600)
  // Password values are intentionally never stored or logged.
  return { simulated: true, updated: true }
}

/**
 * Updates non-sensitive customer profile details.
 */
export async function updateProfile(currentUser, updates) {
  if (!APP_CONFIG.useMockData) {
    throw new Error(
      'Backend profile update endpoint contract is not configured yet.',
    )
  }

  await delay(550)

  const existing = getStoredSession()
  const updatedUser = {
    ...currentUser,
    ...updates,
    annualIncome:
      updates.annualIncome === '' ? '' : Number(updates.annualIncome),
  }

  saveNonSensitiveSession(updatedUser, existing?.rememberMe ?? false)
  return updatedUser
}

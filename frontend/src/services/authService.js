import apiClient, { refreshCsrfToken } from './apiClient'
import { APP_CONFIG } from './config'
import { formatIndianMonthYear } from '../utils/formatters'
import { DEMO_CUSTOMER } from './mock/mockData'

/**
 * Storage keys for non-sensitive session profile only.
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

export function clearStoredSession() {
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

function mergeProfileMetadata(serverUser, extraFields = {}) {
  const existing = getStoredSession()?.user
  const isSameUser = existing?.email === serverUser.email
  const base = isSameUser ? existing : {}

  return {
    mobile: '',
    houseFlatNumber: '',
    streetArea: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    employmentStatus: '',
    employerName: '',
    jobTitle: '',
    annualIncome: '',
    memberSince: formatIndianMonthYear(),
    ...base,
    ...extraFields,
    id: serverUser.id,
    fullName: serverUser.fullName,
    email: serverUser.email,
    isDemoAccount: false,
  }
}

/**
 * Retrieves the currently authenticated customer from the Spring Boot session.
 */
export async function fetchCurrentUser() {
  if (APP_CONFIG.useMockData) {
    return getStoredSession()?.user ?? null
  }

  try {
    const response = await apiClient.get('/auth/me')
    const existing = getStoredSession()
    const mergedUser = mergeProfileMetadata(response.data)
    saveNonSensitiveSession(mergedUser, existing?.rememberMe ?? false)
    return mergedUser
  } catch (error) {
    if (error?.status === 401) {
      clearStoredSession()
      return null
    }
    throw error
  }
}

/**
 * Registers a new customer account via POST /api/auth/register, then signs in.
 */
export async function signup({
  fullName,
  email,
  mobile = '',
  password,
  confirmPassword,
  securityAnswers = [],
}) {
  if (!APP_CONFIG.useMockData) {
    const normalizedEmail = email.trim().toLowerCase()
    await apiClient.post('/auth/register', {
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      confirmPassword,
      securityAnswers: securityAnswers.map((item) => ({
        question: item.question,
        answer: item.answer.trim(),
      })),
    })

    await apiClient.post('/auth/login', {
      email: normalizedEmail,
      password,
    })
    await refreshCsrfToken()

    const meResponse = await apiClient.get('/auth/me')
    const createdUser = mergeProfileMetadata(meResponse.data, {
      mobile: mobile.trim(),
    })
    saveNonSensitiveSession(createdUser, false)
    return createdUser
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
    houseFlatNumber: '',
    streetArea: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    employmentStatus: '',
    employerName: '',
    jobTitle: '',
    annualIncome: '',
    memberSince: formatIndianMonthYear(),
    isDemoAccount: false,
  }

  saveNonSensitiveSession(newUser, false)
  return newUser
}

/**
 * Authenticates an existing customer via POST /api/auth/login and loads GET /api/auth/me.
 */
export async function login({
  email,
  password,
  rememberMe = false,
  useDemoProfile = false,
}) {
  if (!APP_CONFIG.useMockData) {
    const normalizedEmail = email.trim().toLowerCase()
    await apiClient.post('/auth/login', {
      email: normalizedEmail,
      password,
    })
    await refreshCsrfToken()

    const meResponse = await apiClient.get('/auth/me')
    const user = mergeProfileMetadata(meResponse.data)
    saveNonSensitiveSession(user, rememberMe)
    return user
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
        houseFlatNumber: '',
        streetArea: '',
        city: '',
        state: '',
        pinCode: '',
        country: 'India',
        employmentStatus: '',
        employerName: '',
        jobTitle: '',
        annualIncome: '',
        memberSince: formatIndianMonthYear(),
        isDemoAccount: false,
      }

  saveNonSensitiveSession(user, rememberMe)
  return user
}

/**
 * Invalidates the active backend session via POST /api/auth/logout and clears client state.
 */
export async function logout() {
  if (!APP_CONFIG.useMockData) {
    try {
      await apiClient.post('/auth/logout')
    } catch (error) {
      if (error?.status !== 401) {
        throw error
      }
    } finally {
      clearStoredSession()
      await refreshCsrfToken().catch(() => {})
    }
    return
  }

  await delay(150)
  clearStoredSession()
}

/**
 * Initiates password recovery via POST /api/auth/forgot-password and returns security questions.
 */
export async function requestPasswordReset({ email }) {
  if (!APP_CONFIG.useMockData) {
    const response = await apiClient.post('/auth/forgot-password', {
      email: email.trim().toLowerCase(),
    })
    return {
      simulated: false,
      ...response.data,
    }
  }

  await delay(550)
  return {
    simulated: true,
    email: email.trim().toLowerCase(),
    securityQuestions: ['FIRST_PET', 'FAVORITE_BOOK'],
  }
}

/**
 * Resets password via POST /api/auth/reset-password using credentials or recovery answers.
 */
export async function resetPassword({
  email,
  currentPassword,
  securityAnswers,
  newPassword,
  confirmPassword,
}) {
  if (!APP_CONFIG.useMockData) {
    const payload = {
      email: email ? email.trim().toLowerCase() : undefined,
      currentPassword: currentPassword || undefined,
      securityAnswers:
        Array.isArray(securityAnswers) && securityAnswers.length > 0
          ? securityAnswers.map((item) => ({
              question: item.question,
              answer: item.answer.trim(),
            }))
          : undefined,
      newPassword,
      confirmPassword,
    }
    const response = await apiClient.post('/auth/reset-password', payload)
    return {
      simulated: false,
      updated: true,
      ...response.data,
    }
  }

  await delay(600)
  return { simulated: true, updated: true }
}

/**
 * Updates non-sensitive customer profile details locally for form pre-fill.
 */
export async function updateProfile(currentUser, updates) {
  await delay(APP_CONFIG.useMockData ? 550 : 120)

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

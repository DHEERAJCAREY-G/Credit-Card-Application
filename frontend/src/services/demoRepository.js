/**
 * Client-side persistence layer for NON-SENSITIVE demo applications, cards,
 * and in-progress form drafts, scoped per authenticated customer ID.
 *
 * SECURITY: Passwords, PINs, CVVs, tokens, and secrets are explicitly stripped
 * and NEVER persisted in localStorage or sessionStorage.
 */

const STORE_KEY = 'nivora_demo_store_v1'
const FORBIDDEN_KEYS = new Set([
  'password',
  'confirmPassword',
  'newPassword',
  'pin',
  'newPin',
  'confirmPin',
  'cvv',
  'token',
  'secret',
])

function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue)
  }
  if (value && typeof value === 'object') {
    const clean = {}
    Object.entries(value).forEach(([key, val]) => {
      if (!FORBIDDEN_KEYS.has(key)) {
        clean[key] = sanitizeValue(val)
      }
    })
    return clean
  }
  return value
}

function readStore() {
  if (typeof window === 'undefined') {
    return { applicationsByUser: {}, cardsByUser: {}, draftsByUser: {} }
  }
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) return { applicationsByUser: {}, cardsByUser: {}, draftsByUser: {} }
    const parsed = JSON.parse(raw)
    return {
      applicationsByUser: parsed?.applicationsByUser || {},
      cardsByUser: parsed?.cardsByUser || {},
      draftsByUser: parsed?.draftsByUser || {},
    }
  } catch {
    return { applicationsByUser: {}, cardsByUser: {}, draftsByUser: {} }
  }
}

function writeStore(store) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(sanitizeValue(store)))
  } catch {
    // Gracefully ignore storage quota issues in demo mode.
  }
}

export function getUserApplications(userId, seedList = null) {
  if (!userId) return []
  const store = readStore()
  if (!store.applicationsByUser[userId] && Array.isArray(seedList)) {
    store.applicationsByUser[userId] = sanitizeValue(seedList)
    writeStore(store)
  }
  return store.applicationsByUser[userId] || []
}

export function saveUserApplications(userId, applications) {
  if (!userId) return
  const store = readStore()
  store.applicationsByUser[userId] = sanitizeValue(applications)
  writeStore(store)
}

export function getUserCards(userId, seedList = null) {
  if (!userId) return []
  const store = readStore()
  if (!store.cardsByUser[userId] && Array.isArray(seedList)) {
    store.cardsByUser[userId] = sanitizeValue(seedList)
    writeStore(store)
  }
  return store.cardsByUser[userId] || []
}

export function saveUserCards(userId, cards) {
  if (!userId) return
  const store = readStore()
  store.cardsByUser[userId] = sanitizeValue(cards)
  writeStore(store)
}

export function getUserDraft(userId) {
  if (!userId) return null
  const store = readStore()
  return store.draftsByUser[userId] || null
}

export function saveUserDraft(userId, draft) {
  if (!userId) return
  const store = readStore()
  store.draftsByUser[userId] = sanitizeValue(draft)
  writeStore(store)
}

export function clearUserDraft(userId) {
  if (!userId) return
  const store = readStore()
  delete store.draftsByUser[userId]
  writeStore(store)
}

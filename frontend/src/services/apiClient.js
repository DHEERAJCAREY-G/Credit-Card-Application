import axios from 'axios'
import { APP_CONFIG } from './config'

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete'])

let csrfState = {
  headerName: 'X-CSRF-TOKEN',
  token: null,
}
let csrfPromise = null

/**
 * Centralized Axios client configured for Spring Boot session cookies and CSRF tokens.
 */
const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.requestTimeoutMs,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

export function clearCsrfToken() {
  csrfState = { headerName: 'X-CSRF-TOKEN', token: null }
  csrfPromise = null
}

export async function refreshCsrfToken() {
  clearCsrfToken()
  return ensureCsrfToken(true)
}

export async function ensureCsrfToken(force = false) {
  if (!force && csrfState.token) {
    return csrfState
  }
  if (!csrfPromise) {
    csrfPromise = apiClient
      .get('/auth/csrf')
      .then((response) => {
        const data = response.data || {}
        csrfState = {
          headerName: data.headerName || 'X-CSRF-TOKEN',
          token: data.token || null,
        }
        return csrfState
      })
      .finally(() => {
        csrfPromise = null
      })
  }
  return csrfPromise
}

apiClient.interceptors.request.use(
  async (config) => {
    const method = (config.method || 'get').toLowerCase()
    if (MUTATING_METHODS.has(method)) {
      const { headerName, token } = await ensureCsrfToken()
      if (token) {
        config.headers = config.headers || {}
        config.headers[headerName] = token
      }
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config
    const status = error.response?.status ?? null

    if (
      status === 403 &&
      originalConfig &&
      !originalConfig._csrfRetried &&
      MUTATING_METHODS.has((originalConfig.method || '').toLowerCase())
    ) {
      originalConfig._csrfRetried = true
      try {
        const { headerName, token } = await refreshCsrfToken()
        if (token) {
          originalConfig.headers = originalConfig.headers || {}
          originalConfig.headers[headerName] = token
          return apiClient(originalConfig)
        }
      } catch {
        // Fall through to normalized error
      }
    }

    const data = error.response?.data
    const fieldErrors = data?.fieldErrors || null
    const firstFieldMsg =
      fieldErrors && typeof fieldErrors === 'object'
        ? Object.values(fieldErrors)[0]
        : null

    const normalizedError = {
      status,
      fieldErrors,
      message:
        (data?.message && data.message !== 'Validation failed' ? data.message : null) ||
        firstFieldMsg ||
        data?.message ||
        data?.detail ||
        error.message ||
        'An unexpected network error occurred.',
      original: error,
    }
    return Promise.reject(normalizedError)
  },
)

export default apiClient

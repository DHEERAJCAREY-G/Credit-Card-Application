import axios from 'axios'
import { APP_CONFIG } from './config'

/**
 * Centralized Axios client for future Spring Boot backend integration.
 * Do not call backend endpoints until their API contracts are confirmed.
 * Interceptors are kept minimal and ready for token attachment and normalized errors.
 */
const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.requestTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = {
      status: error.response?.status ?? null,
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred.',
      original: error,
    }
    return Promise.reject(normalizedError)
  },
)

export default apiClient

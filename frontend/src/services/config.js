/**
 * Environment configuration for the NIVORA frontend.
 * Backend base URL is driven by Vite environment variables so it can switch
 * cleanly between local Spring Boot, staging, and production environments.
 */
export const APP_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  useMockData: import.meta.env.VITE_USE_MOCK_DATA !== 'false',
  requestTimeoutMs: 15000,
}

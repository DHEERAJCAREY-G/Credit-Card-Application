/**
 * Environment configuration for the NIVORA frontend.
 * Defaults to live Spring Boot backend via '/api' (proxied in Vite dev or same-origin).
 * Set VITE_USE_MOCK_DATA=true only if running offline synthetic demo mode.
 */
export const APP_CONFIG = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  useMockData: import.meta.env.VITE_USE_MOCK_DATA === 'true',
  requestTimeoutMs: 15000,
}

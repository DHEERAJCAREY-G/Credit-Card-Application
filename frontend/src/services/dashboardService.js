import apiClient from './apiClient'
import { APP_CONFIG } from './config'
import {
  DEMO_DASHBOARD_SUMMARY,
  EMPTY_DASHBOARD_SUMMARY,
} from './mock/mockData'

function delay(ms = 350) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/**
 * Fetches dashboard summary data for the signed-in customer.
 * Uses clearly labeled synthetic demo data until backend endpoints are confirmed.
 */
export async function getDashboardSummary(user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error(
      'Backend dashboard endpoint contract is not configured yet. Enable VITE_USE_MOCK_DATA=true for demo mode.',
    )
  }

  await delay(380)

  if (user?.isDemoAccount) {
    return DEMO_DASHBOARD_SUMMARY
  }

  return EMPTY_DASHBOARD_SUMMARY
}

import apiClient from './apiClient'
import { getApplications } from './applicationService'
import { getCreditCards } from './cardService'
import { APP_CONFIG } from './config'
import {
  APPLICATION_STATUS,
  APPLICATION_STATUS_TONES,
} from './mock/mockApplicationData'
import {
  DEMO_DASHBOARD_SUMMARY,
  EMPTY_DASHBOARD_SUMMARY,
} from './mock/mockData'

/**
 * Fetches dashboard summary data for the signed-in customer.
 * Integrates live in-memory demo applications and cards from Milestone 3 services
 * so new submissions immediately reflect on /dashboard.
 */
export async function getDashboardSummary(user) {
  if (!APP_CONFIG.useMockData) {
    void apiClient
    throw new Error(
      'Backend dashboard endpoint contract is not configured yet. Enable VITE_USE_MOCK_DATA=true for demo mode.',
    )
  }

  const [applications, cards] = await Promise.all([
    getApplications(user),
    getCreditCards(user),
  ])

  const base = user?.isDemoAccount ? DEMO_DASHBOARD_SUMMARY : EMPTY_DASHBOARD_SUMMARY

  const approvedCount = applications.filter(
    (app) => app.status === APPLICATION_STATUS.APPROVED,
  ).length
  const rejectedCount = applications.filter(
    (app) => app.status === APPLICATION_STATUS.REJECTED,
  ).length
  const pendingCount = applications.length - approvedCount - rejectedCount

  const normalizedApplications = applications.map((app) => ({
    id: app.id,
    product: app.product,
    status: app.status,
    tone: APPLICATION_STATUS_TONES[app.status] || 'neutral',
    submittedAt: app.submittedAt,
    note: app.summary,
  }))

  const dynamicActivity = applications
    .filter((app) => app.isDemoSubmission)
    .map((app) => ({
      id: `act-sub-${app.id}`,
      type: 'application',
      title: `Application ${app.id} submitted`,
      description: app.summary,
      timestamp: 'Just now',
      tone: APPLICATION_STATUS_TONES[app.status] || 'accent',
    }))

  return {
    ...base,
    applicationStats: {
      total: applications.length,
      approved: approvedCount,
      pending: pendingCount,
      rejected: rejectedCount,
    },
    approvedCards: cards,
    applications: normalizedApplications,
    recentActivity: [...dynamicActivity, ...base.recentActivity],
  }
}

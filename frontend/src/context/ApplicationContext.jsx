import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import * as applicationService from '../services/applicationService'
import * as cardService from '../services/cardService'
import { APP_CONFIG } from '../services/config'
import {
  clearUserDraft,
  getUserDraft,
  saveUserDraft,
} from '../services/demoRepository'
import { createEmptyApplicationDraft } from '../utils/applicationSchema'
import { APPLICATION_STATUS } from '../services/mock/mockApplicationData'
import { ApplicationContext } from './applicationContextObject'

function deriveCreditScoreSummary(user, applications) {
  // Stored credit score takes precedence when available (demo customer profile).
  if (user?.isDemoAccount) {
    return {
      value: 300,
      max: 500,
      tier: 'Gold',
      category: 'Established Credit',
      explanation:
        'Existing stored demo credit score (300) takes priority in eligibility previews. Actual scoring is always determined by the backend.',
      lastUpdated: 'Stored demo score',
    }
  }

  const latestScored = applications.find(
    (app) => app.score !== null && app.score !== undefined,
  )

  if (!latestScored) {
    return {
      value: null,
      max: 500,
      tier: 'Pending',
      category: 'Not Evaluated Yet',
      explanation:
        'Submit your first credit card application to receive a demo score estimate and matched card tier.',
      lastUpdated: 'Awaiting first application',
    }
  }

  const tierMap = {
    500: { tier: 'Platinum', category: 'Premier Credit' },
    300: { tier: 'Gold', category: 'Established Credit' },
    150: { tier: 'Visa', category: 'Good Standing' },
    50: { tier: 'Review', category: 'Document Review' },
  }
  const meta = tierMap[latestScored.score] || { tier: 'Review', category: 'Evaluated' }

  return {
    value: latestScored.score,
    max: 500,
    tier: meta.tier,
    category: meta.category,
    explanation: latestScored.eligibilityReason || latestScored.summary,
    lastUpdated: `Estimated from ${latestScored.id} · ${latestScored.submittedAt}`,
  }
}

/**
 * Centralized reactive state for customer applications, issued demo cards,
 * and persistent non-sensitive form drafts.
 */
export function ApplicationProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [storeState, setStoreState] = useState({
    userId: null,
    applications: [],
    cards: [],
    draft: null,
    error: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const submitGuardRef = useRef(false)

  useEffect(() => {
    if (!userId) return undefined
    let active = true

    Promise.all([
      applicationService.getApplications(user),
      cardService.getCreditCards(user),
    ])
      .then(([applications, cards]) => {
        if (!active) return
        const storedDraft = getUserDraft(userId)
        setStoreState({
          userId,
          applications,
          cards,
          draft: storedDraft || createEmptyApplicationDraft(user),
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setStoreState({
          userId,
          applications: [],
          cards: [],
          draft: createEmptyApplicationDraft(user),
          error: err.message || 'Unable to load customer application data.',
        })
      })

    return () => {
      active = false
    }
  }, [user, userId])

  const isLoading = Boolean(userId && storeState.userId !== userId)
  const applications = useMemo(
    () => (userId && storeState.userId === userId ? storeState.applications : []),
    [userId, storeState.userId, storeState.applications],
  )
  const cards = useMemo(
    () => (userId && storeState.userId === userId ? storeState.cards : []),
    [userId, storeState.userId, storeState.cards],
  )
  const draft =
    userId && storeState.userId === userId && storeState.draft
      ? storeState.draft
      : createEmptyApplicationDraft(user)
  const error = userId && storeState.userId === userId ? storeState.error : ''

  const refreshData = useCallback(async () => {
    if (!user) return
    const [nextApps, nextCards] = await Promise.all([
      applicationService.getApplications(user),
      cardService.getCreditCards(user),
    ])
    setStoreState((prev) => ({
      ...prev,
      userId: user.id,
      applications: nextApps,
      cards: nextCards,
      error: '',
    }))
  }, [user])

  const updateDraft = useCallback(
    (updater) => {
      if (!userId) return
      setStoreState((prev) => {
        const baseDraft = prev.draft || createEmptyApplicationDraft(user)
        const nextDraft =
          typeof updater === 'function' ? updater(baseDraft) : { ...baseDraft, ...updater }
        saveUserDraft(userId, nextDraft)
        return { ...prev, draft: nextDraft }
      })
    },
    [user, userId],
  )

  const resetDraft = useCallback(() => {
    if (!userId) return
    clearUserDraft(userId)
    setStoreState((prev) => ({
      ...prev,
      draft: createEmptyApplicationDraft(user),
    }))
  }, [user, userId])

  const existingCreditScore = user?.isDemoAccount ? 300 : null

  const submitApplication = useCallback(
    async (formValues) => {
      if (!user) throw new Error('You must be signed in to submit an application.')
      if (submitGuardRef.current) {
        throw new Error('Submission already in progress. Please wait a moment.')
      }

      submitGuardRef.current = true
      setSubmitting(true)
      try {
        const { application, issuedCard } = await applicationService.submitApplication(
          formValues,
          user,
          existingCreditScore,
        )
        clearUserDraft(user.id)

        let nextCards = issuedCard ? [issuedCard] : null
        if (!APP_CONFIG.useMockData) {
          try {
            nextCards = await cardService.getCreditCards(user)
          } catch {
            // Fall back to issuedCard if card listing refresh fails
          }
        }

        setStoreState((prev) => ({
          ...prev,
          applications: [application, ...prev.applications],
          cards: nextCards
            ? nextCards
            : issuedCard
              ? [issuedCard, ...prev.cards]
              : prev.cards,
          draft: createEmptyApplicationDraft(user),
        }))

        return { application, issuedCard }
      } finally {
        submitGuardRef.current = false
        setSubmitting(false)
      }
    },
    [user, existingCreditScore],
  )

  const setupCardPin = useCallback(
    async (cardId, pinPayload) => {
      if (!user) throw new Error('You must be signed in to configure a card PIN.')
      const result = await cardService.setupCardPin(cardId, user, pinPayload)
      setStoreState((prev) => ({
        ...prev,
        cards: prev.cards.map((card) =>
          card.id === cardId || card.applicationId === cardId
            ? { ...card, pinConfigured: true, firstTimeLogin: false }
            : card,
        ),
      }))
      return result
    },
    [user],
  )

  const creditScoreSummary = useMemo(
    () => deriveCreditScoreSummary(user, applications),
    [user, applications],
  )

  const applicationStats = useMemo(() => {
    const approved = applications.filter(
      (app) => app.status === APPLICATION_STATUS.APPROVED,
    ).length
    const rejected = applications.filter(
      (app) => app.status === APPLICATION_STATUS.REJECTED,
    ).length
    const pending = applications.length - approved - rejected
    return {
      total: applications.length,
      approved,
      pending,
      rejected,
    }
  }, [applications])

  const recentActivity = useMemo(
    () =>
      applications.slice(0, 6).map((app) => ({
        id: `act-${app.id}`,
        title: `${app.product} (${app.id})`,
        description: app.summary,
        timestamp: app.updatedAt || app.submittedAt,
        tone:
          app.status === APPLICATION_STATUS.APPROVED
            ? 'success'
            : app.status === APPLICATION_STATUS.DOCUMENTS_REQUIRED
              ? 'warning'
              : app.status === APPLICATION_STATUS.REJECTED
                ? 'danger'
                : 'accent',
      })),
    [applications],
  )

  const value = useMemo(
    () => ({
      applications,
      cards,
      draft,
      isLoading,
      error,
      submitting,
      existingCreditScore,
      creditScoreSummary,
      applicationStats,
      recentActivity,
      refreshData,
      updateDraft,
      resetDraft,
      submitApplication,
      setupCardPin,
    }),
    [
      applications,
      cards,
      draft,
      isLoading,
      error,
      submitting,
      existingCreditScore,
      creditScoreSummary,
      applicationStats,
      recentActivity,
      refreshData,
      updateDraft,
      resetDraft,
      submitApplication,
      setupCardPin,
    ],
  )

  return (
    <ApplicationContext.Provider value={value}>
      {children}
    </ApplicationContext.Provider>
  )
}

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

function deriveCreditScoreSummary(user, applications, storedScoreRecord) {
  if (user?.isDemoAccount) {
    return {
      value: 300,
      max: 500,
      tier: 'Gold',
      category: 'Established Credit',
      explanation:
        'Existing stored credit score (300) takes priority in eligibility checks.',
      lastUpdated: 'Stored score',
    }
  }

  const latestScored = applications.find(
    (app) => app.score !== null && app.score !== undefined,
  )
  const scoreValue =
    storedScoreRecord?.creditScore ?? latestScored?.score ?? null

  if (scoreValue === null || scoreValue === undefined) {
    return {
      value: null,
      max: 500,
      tier: 'Pending',
      category: 'Not Evaluated Yet',
      explanation:
        'Submit your first credit card application to receive your credit score and matched card tier.',
      lastUpdated: 'Awaiting first application',
    }
  }

  const tierMap = {
    500: { tier: 'Platinum', category: 'Premier Credit' },
    300: { tier: 'Gold', category: 'Established Credit' },
    150: { tier: 'Visa', category: 'Good Standing' },
    50: { tier: 'Review', category: 'Document Review' },
  }
  const meta = tierMap[scoreValue] || { tier: 'Review', category: 'Evaluated' }

  return {
    value: scoreValue,
    max: 500,
    tier: meta.tier,
    category: meta.category,
    explanation:
      latestScored?.eligibilityReason ||
      latestScored?.summary ||
      'Evaluated and stored by the backend credit scoring engine.',
    lastUpdated: latestScored
      ? `Updated ${latestScored.submittedAt}`
      : 'Stored credit score',
  }
}

/**
 * Centralized reactive state for customer applications, credit score, cards,
 * and database-backed in-progress form drafts.
 */
export function ApplicationProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const userRef = useRef(user)
  useEffect(() => {
    userRef.current = user
  }, [user])

  const [storeState, setStoreState] = useState({
    userId: null,
    applications: [],
    cards: [],
    storedCreditScore: null,
    draft: null,
    error: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const submitGuardRef = useRef(false)
  const draftSaveTimerRef = useRef(null)

  useEffect(() => {
    if (!userId) return undefined
    let active = true
    const currentUser = userRef.current

    Promise.all([
      applicationService.getApplications(currentUser),
      cardService.getCreditCards(currentUser),
      APP_CONFIG.useMockData
        ? Promise.resolve(getUserDraft(userId))
        : applicationService.getApplicationDraft(),
    ])
      .then(async ([applications, cards, serverDraft]) => {
        if (!active) return
        let storedCreditScore = null
        const firstCustomerId = applications.find((a) => a.customerId)?.customerId
        if (!APP_CONFIG.useMockData && firstCustomerId) {
          try {
            storedCreditScore = await applicationService.getCustomerCreditScore(
              firstCustomerId,
            )
          } catch {
            storedCreditScore = null
          }
        }
        if (!active) return
        setStoreState({
          userId,
          applications,
          cards,
          storedCreditScore,
          draft: serverDraft || createEmptyApplicationDraft(currentUser),
          error: '',
        })
      })
      .catch((err) => {
        if (!active) return
        setStoreState({
          userId,
          applications: [],
          cards: [],
          storedCreditScore: null,
          draft: createEmptyApplicationDraft(currentUser),
          error: err.message || 'Unable to load customer application data.',
        })
      })

    return () => {
      active = false
    }
  }, [userId])

  const isLoading = Boolean(userId && storeState.userId !== userId)
  const applications = useMemo(
    () => (userId && storeState.userId === userId ? storeState.applications : []),
    [userId, storeState.userId, storeState.applications],
  )
  const cards = useMemo(
    () => (userId && storeState.userId === userId ? storeState.cards : []),
    [userId, storeState.userId, storeState.cards],
  )
  const storedCreditScore =
    userId && storeState.userId === userId ? storeState.storedCreditScore : null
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
    let nextScore = null
    const firstCustomerId = nextApps.find((a) => a.customerId)?.customerId
    if (!APP_CONFIG.useMockData && firstCustomerId) {
      try {
        nextScore = await applicationService.getCustomerCreditScore(firstCustomerId)
      } catch {
        nextScore = null
      }
    }
    setStoreState((prev) => ({
      ...prev,
      userId: user.id,
      applications: nextApps,
      cards: nextCards,
      storedCreditScore: nextScore,
      error: '',
    }))
  }, [user])

  const updateDraft = useCallback(
    (updater) => {
      if (!userId) return
      setStoreState((prev) => {
        const baseDraft = prev.draft || createEmptyApplicationDraft(userRef.current)
        const nextDraft =
          typeof updater === 'function' ? updater(baseDraft) : { ...baseDraft, ...updater }
        if (APP_CONFIG.useMockData) {
          saveUserDraft(userId, nextDraft)
        } else {
          if (draftSaveTimerRef.current) {
            clearTimeout(draftSaveTimerRef.current)
          }
          draftSaveTimerRef.current = setTimeout(() => {
            applicationService.saveApplicationDraft(nextDraft)
          }, 450)
        }
        return { ...prev, draft: nextDraft }
      })
    },
    [userId],
  )

  const resetDraft = useCallback(() => {
    if (!userId) return
    if (draftSaveTimerRef.current) {
      clearTimeout(draftSaveTimerRef.current)
    }
    if (APP_CONFIG.useMockData) {
      clearUserDraft(userId)
    } else {
      applicationService.clearApplicationDraft()
    }
    setStoreState((prev) => ({
      ...prev,
      draft: createEmptyApplicationDraft(userRef.current),
    }))
  }, [userId])

  const existingCreditScore =
    storedCreditScore?.creditScore ?? (user?.isDemoAccount ? 300 : null)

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
        if (draftSaveTimerRef.current) {
          clearTimeout(draftSaveTimerRef.current)
        }
        if (APP_CONFIG.useMockData) {
          clearUserDraft(user.id)
        } else {
          applicationService.clearApplicationDraft()
        }

        let nextCards = issuedCard ? [issuedCard] : null
        let nextScore = storedCreditScore
        if (!APP_CONFIG.useMockData) {
          try {
            nextCards = await cardService.getCreditCards(user)
          } catch {
            // Fall back to issuedCard if card listing refresh fails
          }
          if (application.customerId) {
            try {
              nextScore = await applicationService.getCustomerCreditScore(
                application.customerId,
              )
            } catch {
              // Ignore if credit score not created yet
            }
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
          storedCreditScore: nextScore,
          draft: createEmptyApplicationDraft(user),
        }))

        return { application, issuedCard }
      } finally {
        submitGuardRef.current = false
        setSubmitting(false)
      }
    },
    [user, existingCreditScore, storedCreditScore],
  )

  const setupCardPin = useCallback(
    async (cardId, pinPayload) => {
      if (!user) throw new Error('You must be signed in to configure a card PIN.')
      const result = await cardService.setupCardPin(cardId, user, pinPayload)
      setStoreState((prev) => ({
        ...prev,
        applications: prev.applications.map((app) =>
          app.id === cardId || app.cardId === cardId
            ? { ...app, firstTimeLogin: false }
            : app,
        ),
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
    () => deriveCreditScoreSummary(user, applications, storedCreditScore),
    [user, applications, storedCreditScore],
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

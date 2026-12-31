import { useEffect, useId, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileWarning,
  XCircle,
} from 'lucide-react'
import { InteractiveCreditCard } from '../cards'
import { Badge, Button, Card, FormAlert } from '../common'
import {
  APPLICATION_STATUS,
  APPLICATION_STATUS_LABELS,
} from '../../services/mock/mockApplicationData'
import { ROUTES } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import './EligibilityReveal.css'

/**
 * Documented maximum card tier limit used strictly as the visual scale ceiling
 * for the circular gauge and horizontal bar (NOT an approval probability).
 */
const MAX_DOCUMENTED_LIMIT = 40000

function getCardMeta(product = '') {
  const lower = product.toLowerCase()
  if (lower.includes('platinum')) return { variant: 'platinum', tier: 'Platinum', network: 'VISA SIGNATURE' }
  if (lower.includes('gold')) return { variant: 'gold', tier: 'Gold', network: 'MASTERCARD WORLD' }
  return { variant: 'visa', tier: 'Visa', network: 'VISA' }
}

/**
 * Smooth INR count-up hook that strictly converges to the exact provided amount
 * and respects prefers-reduced-motion.
 */
function useCountUp(targetValue, active) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const [animatedValue, setAnimatedValue] = useState(() =>
    prefersReduced || !active ? targetValue : 0,
  )

  useEffect(() => {
    if (!active || prefersReduced || !targetValue) return undefined

    let frameId = 0
    const duration = 950
    const startTime = performance.now()

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedValue(Math.round(targetValue * eased))

      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [targetValue, active, prefersReduced])

  if (!active || prefersReduced) return targetValue
  return animatedValue
}

/**
 * Interactive Credit Eligibility Reveal experience.
 * Displays ONLY actual/persisted application data returned from the service layer —
 * never calculates or invents a different credit limit or approval outcome.
 */
function EligibilityReveal({ application, issuedCard = null }) {
  const gradientId = useId()

  const status = application.status
  const isApproved =
    status === APPLICATION_STATUS.APPROVED &&
    typeof application.creditLimit === 'number' &&
    application.creditLimit > 0
  const isDocReview = status === APPLICATION_STATUS.DOCUMENTS_REQUIRED
  const isRejected = status === APPLICATION_STATUS.REJECTED
  const isPendingOrReview =
    status === APPLICATION_STATUS.PENDING || status === APPLICATION_STATUS.UNDER_REVIEW

  const targetLimit = isApproved ? application.creditLimit : 0
  const displayedLimit = useCountUp(targetLimit, isApproved)

  const gaugeRadius = 96
  const gaugeCircumference = 2 * Math.PI * gaugeRadius
  const fillFraction = isApproved
    ? Math.max(0.05, Math.min(1, targetLimit / MAX_DOCUMENTED_LIMIT))
    : 0
  const targetDashOffset = gaugeCircumference * (1 - fillFraction)

  const [barExpanded, setBarExpanded] = useState(false)
  useEffect(() => {
    if (!isApproved) return undefined
    const timer = requestAnimationFrame(() => setBarExpanded(true))
    return () => cancelAnimationFrame(timer)
  }, [isApproved])

  const cardMeta = issuedCard
    ? {
        variant: issuedCard.variant,
        tier: issuedCard.tier,
        network: issuedCard.network,
        lastFour: issuedCard.lastFour,
        expiry: issuedCard.expiry,
        holderName: issuedCard.cardholderName || application.applicantName,
      }
    : {
        ...getCardMeta(application.product),
        lastFour: '••••',
        expiry: '—',
        holderName: application.applicantName,
      }

  const bannerToneClass = isApproved
    ? 'nv-reveal-banner--approved'
    : isDocReview
      ? 'nv-reveal-banner--warning'
      : isRejected
        ? 'nv-reveal-banner--danger'
        : ''

  const checkToneClass = isApproved
    ? 'nv-reveal-check--approved'
    : isDocReview
      ? 'nv-reveal-check--warning'
      : isRejected
        ? 'nv-reveal-check--danger'
        : ''

  const StatusIcon = isApproved
    ? CheckCircle2
    : isDocReview
      ? FileWarning
      : isRejected
        ? XCircle
        : Clock3

  const friendlyStatus = APPLICATION_STATUS_LABELS[status] || status
  const isDemo = Boolean(application.isDemoSubmission || application.isEstimate)

  return (
    <div className="nv-reveal">
      {/* Confirmation & Transition Banner */}
      <section className={`nv-reveal-banner ${bannerToneClass}`} aria-live="polite">
        {isApproved && (
          <div className="nv-reveal-particles" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        )}

        <span className={`nv-reveal-check ${checkToneClass}`} aria-hidden="true">
          <StatusIcon size={32} />
        </span>

        <span className="nv-reveal-kicker">Your application has been submitted</span>

        <Badge
          tone={
            isApproved
              ? 'success'
              : isDocReview
                ? 'warning'
                : isRejected
                  ? 'danger'
                  : 'accent'
          }
          dot
        >
          {friendlyStatus}
          {isDemo ? ' · Demo Data' : ''}
        </Badge>

        <h1 className="nv-reveal-title">
          {isApproved
            ? `Your ${cardMeta.tier} card eligibility is ready`
            : isDocReview
              ? 'We need a few more documents to continue'
              : isRejected
                ? 'Application decision update'
                : 'We are checking your application'}
        </h1>

        <p className="nv-reveal-subtitle">
          Thank you, <strong>{application.applicantName}</strong>.{' '}
          {isApproved
            ? `Below is the credit limit recorded for application ${application.id}. In production, final approval and limits come exclusively from the Spring Boot backend.`
            : application.summary}
        </p>
      </section>

      {/* APPROVED: Animated Circular Limit Gauge + Interactive 3D Card Reveal */}
      {isApproved && (
        <section className="nv-reveal-showcase" aria-label="Eligible credit limit and card reveal">
          <Card padding="lg" className="nv-limit-panel">
            <div>
              <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.2rem' }}>
                Eligible Credit Limit
              </h2>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                {isDemo
                  ? 'Demonstration estimate — not confirmed by live backend'
                  : 'Confirmed from application record'}
              </p>
            </div>

            <div
              className="nv-limit-gauge-wrap"
              role="img"
              aria-label={`Eligible credit limit ${formatCurrency(targetLimit)} for ${cardMeta.tier} card`}
            >
              <svg viewBox="0 0 220 220" className="nv-limit-gauge-svg" fill="none">
                <defs>
                  <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="55%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <circle
                  cx="110"
                  cy="110"
                  r={gaugeRadius}
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeWidth="15"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={gaugeRadius}
                  stroke={`url(#${gradientId})`}
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={barExpanded ? targetDashOffset : gaugeCircumference}
                  style={{
                    transition: 'stroke-dashoffset 1000ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </svg>

              <div className="nv-limit-gauge-center">
                <span className="nv-limit-gauge-label">Eligible Limit</span>
                <span className="nv-limit-gauge-amount tabular-nums">
                  {formatCurrency(displayedLimit)}
                </span>
                <span className="nv-limit-gauge-note">
                  {cardMeta.tier} tier
                </span>
              </div>
            </div>

            {/* Informative horizontal tier scale */}
            <div className="nv-tier-bar">
              <div className="nv-tier-bar__labels">
                <span>Documented tier limit scale</span>
                <span className="tabular-nums">
                  {formatCurrency(targetLimit)} / {formatCurrency(MAX_DOCUMENTED_LIMIT)}
                </span>
              </div>
              <div
                className="nv-tier-bar__track"
                role="progressbar"
                aria-valuenow={targetLimit}
                aria-valuemin={0}
                aria-valuemax={MAX_DOCUMENTED_LIMIT}
                aria-label={`Limit scale ${formatCurrency(targetLimit)} out of ${formatCurrency(MAX_DOCUMENTED_LIMIT)}`}
              >
                <div
                  className="nv-tier-bar__fill"
                  style={{ width: `${barExpanded ? Math.round(fillFraction * 100) : 0}%` }}
                />
              </div>
              <div className="nv-tier-bar__ticks">
                <span>Visa ₹10,000</span>
                <span>Gold ₹20,000</span>
                <span>Platinum ₹40,000</span>
              </div>
            </div>
          </Card>

          <Card padding="lg" className="nv-card-reveal-panel">
            <div>
              <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.2rem' }}>
                {application.product}
              </h2>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                Drag to rotate in 3D or flip to view the card back
              </p>
            </div>

            <InteractiveCreditCard
              variant={cardMeta.variant}
              tierLabel={cardMeta.tier}
              holderName={cardMeta.holderName}
              lastFour={issuedCard ? cardMeta.lastFour : '0000'}
              expiry={cardMeta.expiry}
              network={cardMeta.network}
              compact
            />

            <div className="nv-card-reveal-meta">
              <div>
                <span className="nv-reveal-stat-label">Category</span>
                <span className="nv-reveal-stat-value">{cardMeta.tier}</span>
              </div>
              <div>
                <span className="nv-reveal-stat-label">Status</span>
                <span className="nv-reveal-stat-value">{friendlyStatus}</span>
              </div>
              <div>
                <span className="nv-reveal-stat-label">Application number</span>
                <span className="nv-reveal-stat-value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                  {application.id}
                </span>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* PENDING / UNDER REVIEW / DOC REVIEW / REJECTED */}
      {!isApproved && (
        <Card padding="lg" className="nv-reveal-status-panel">
          <FormAlert
            tone={isDocReview ? 'warning' : isRejected ? 'error' : 'info'}
            title={
              isDocReview
                ? 'Not an automatic rejection'
                : isRejected
                  ? 'Application status update'
                  : 'No approval confirmed yet'
            }
          >
            {isPendingOrReview
              ? 'Your application is still being checked. No credit limit or card approval has been confirmed yet.'
              : application.summary}
          </FormAlert>

          {Array.isArray(application.nextSteps) && application.nextSteps.length > 0 && (
            <div>
              <h2 style={{ fontSize: 'var(--text-base)', marginBottom: '0.7rem' }}>
                What happens next
              </h2>
              <ul className="nv-reveal-steps">
                {application.nextSteps.map((step) => (
                  <li key={step}>
                    <CheckCircle2
                      size={16}
                      style={{ color: 'var(--color-accent-bright)', marginTop: '3px', flexShrink: 0 }}
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {/* Consistent Application Metadata Strip */}
      <div className="nv-reveal-meta">
        <div>
          <span className="nv-reveal-stat-label">Application number</span>
          <span className="nv-reveal-stat-value" style={{ fontFamily: 'var(--font-mono)' }}>
            {application.id}
          </span>
        </div>
        <div>
          <span className="nv-reveal-stat-label">Submitted on</span>
          <span className="nv-reveal-stat-value tabular-nums">{application.submittedAt}</span>
        </div>
        <div>
          <span className="nv-reveal-stat-label">Current status</span>
          <span className="nv-reveal-stat-value">{friendlyStatus}</span>
        </div>
      </div>

      <FormAlert tone="info" title="Backend source of truth">
        Refreshing this page keeps application number <strong>{application.id}</strong> unchanged.
        When the Spring Boot backend is connected, this screen reflects the live server decision directly.
      </FormAlert>

      {isApproved && application.temporaryCardNumber && application.temporaryPin && (
        <FormAlert tone="warning" title="One-time temporary credentials (dev profile)">
          Save these one-time credentials now to complete your first-time PIN setup — they are
          never stored or shown again on refresh.
          <div style={{ marginTop: '0.65rem', fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
            <div>Card number: <strong>{application.temporaryCardNumber}</strong></div>
            <div>Temporary PIN: <strong>{application.temporaryPin}</strong></div>
          </div>
        </FormAlert>
      )}

      <div className="nv-reveal-actions">
        {isApproved && (
          <Button
            to={
              issuedCard?.id
                ? `/cards/${issuedCard.id}/setup-pin`
                : ROUTES.CARDS
            }
            state={
              application.temporaryCardNumber && application.temporaryPin
                ? {
                    temporaryCardNumber: application.temporaryCardNumber,
                    temporaryPin: application.temporaryPin,
                  }
                : undefined
            }
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight size={17} aria-hidden="true" />}
          >
            Set up card PIN
          </Button>
        )}
        <Button
          to={`/applications/${application.id}`}
          variant={isApproved ? 'secondary' : 'primary'}
          size="lg"
          rightIcon={<ArrowRight size={17} aria-hidden="true" />}
        >
          Track application status
        </Button>
        {isApproved && (
          <Button
            to={ROUTES.CARDS}
            variant="outline"
            size="lg"
            leftIcon={<CreditCard size={17} aria-hidden="true" />}
          >
            View My Cards
          </Button>
        )}
        <Button to={ROUTES.DASHBOARD} variant="outline" size="lg">
          Return to dashboard
        </Button>
      </div>
    </div>
  )
}

export default EligibilityReveal

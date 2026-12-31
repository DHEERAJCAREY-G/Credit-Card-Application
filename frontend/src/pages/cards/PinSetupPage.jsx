import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, KeyRound, Lock, ShieldCheck } from 'lucide-react'
import { InteractiveCreditCard } from '../../components/cards'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormAlert,
  Input,
  LoadingSpinner,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { ROUTES } from '../../utils/constants'
import { formatMaskedCardNumber } from '../../utils/formatters'
import { validateConfirmPin, validatePin } from '../../utils/validators'
import './PinSetupPage.css'

/**
 * Dynamic first-time PIN setup page (route: /cards/:id/setup-pin).
 *
 * SECURITY GUARANTEES:
 * - Loads the card dynamically by ID from the authenticated customer's cards.
 * - Validates card status before allowing PIN setup.
 * - PIN values live only in local input state for validation and are cleared immediately.
 * - Never logged, never stored in localStorage/sessionStorage, never sent to mock storage.
 */
function PinSetupPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { cards, isLoading, setupCardPin } = useApplications()
  const { showToast } = useToast()

  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completed, setCompleted] = useState(false)

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading card details..." />
  }

  const card = cards.find((item) => item.id === id) || null

  if (!card) {
    return (
      <div className="nv-pin-page">
        <Link to={ROUTES.CARDS} className="nv-track-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to My Cards</span>
        </Link>
        <EmptyState
          icon={<KeyRound size={24} />}
          title="Credit card not found"
          description="This card could not be found in your account. Open My Cards to select an active card."
          action={
            <Button to={ROUTES.CARDS} variant="primary" size="sm">
              Return to My Cards
            </Button>
          }
        />
      </div>
    )
  }

  const isCardActive = card.status === 'Active'
  const sanitizePinInput = (rawValue) => rawValue.replace(/\D/g, '').slice(0, 4)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isCardActive) {
      setSubmitError('PIN setup is only available for active cards.')
      return
    }

    const nextErrors = {}
    const pinErr = validatePin(pin)
    const confirmErr = validateConfirmPin(pin, confirmPin)
    if (pinErr) nextErrors.pin = pinErr
    if (confirmErr) nextErrors.confirmPin = confirmErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      await setupCardPin(card.id)
      // Immediately clear sensitive values from ephemeral state.
      setPin('')
      setConfirmPin('')
      setErrors({})
      setCompleted(true)
      showToast({
        tone: 'success',
        title: 'Demo PIN setup complete',
        message: 'No PIN value was stored or transmitted.',
      })
    } catch (error) {
      setSubmitError(error.message || 'Unable to complete PIN setup right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="nv-pin-page">
      <Link to={ROUTES.CARDS} className="nv-track-back">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to My Cards</span>
      </Link>

      <div>
        <Badge tone="warning" dot>
          Synthetic Demo Flow
        </Badge>
        <h1 className="nv-cards-title">First-Time PIN Setup</h1>
        <p className="nv-cards-subtitle">
          Configure a 4-digit PIN for your {card.name} ({formatMaskedCardNumber(card.lastFour)}).
          Actual secure PIN activation is handled exclusively by the Spring Boot backend.
        </p>
      </div>

      <div className="nv-pin-grid">
        <Card padding="lg" className="nv-pin-card-preview">
          <InteractiveCreditCard
            variant={card.variant}
            tierLabel={card.tier}
            holderName={card.cardholderName || user?.fullName || 'CARDHOLDER'}
            lastFour={card.lastFour}
            expiry={card.expiry}
            network={card.network}
            compact
            showHint={false}
          />
          <div>
            <p style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{card.name}</p>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                marginBottom: '0.5rem',
              }}
            >
              {formatMaskedCardNumber(card.lastFour)}
            </p>
            <Badge tone={isCardActive ? 'success' : 'warning'} dot>
              Status: {card.status}
            </Badge>
          </div>

          <ul className="nv-pin-security-list" aria-label="Security guarantees">
            <li>
              <ShieldCheck size={14} style={{ color: 'var(--color-success)' }} aria-hidden="true" />
              <span>Never stored in localStorage or sessionStorage</span>
            </li>
            <li>
              <Lock size={14} style={{ color: 'var(--color-accent-bright)' }} aria-hidden="true" />
              <span>Never logged or retained after submission</span>
            </li>
          </ul>
        </Card>

        <Card padding="lg">
          {!isCardActive ? (
            <FormAlert tone="warning" title="Card not active">
              PIN setup is unavailable while card status is <strong>{card.status}</strong>.
            </FormAlert>
          ) : completed ? (
            <div className="nv-pin-success">
              <FormAlert tone="success" title="Demo PIN setup validated">
                Your 4-digit PIN passed format and confirmation checks and was immediately cleared
                from memory. Actual PIN activation will be performed securely by the Spring Boot
                backend once connected.
              </FormAlert>

              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Your card status now shows <strong>PIN Configured (Demo)</strong>.
              </p>

              <Button
                to={ROUTES.CARDS}
                variant="primary"
                leftIcon={<CheckCircle2 size={16} aria-hidden="true" />}
              >
                Return to My Cards
              </Button>
            </div>
          ) : (
            <form className="nv-pin-form" onSubmit={handleSubmit} autoComplete="off" noValidate>
              {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

              <FormAlert tone="info" title="Demo security notice">
                Inputs stay masked and are cleared immediately upon submission. Avoid repeated
                digits (such as 0000).
              </FormAlert>

              <Input
                label="New 4-digit PIN"
                name="newPin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                placeholder="••••"
                value={pin}
                onChange={(event) => {
                  setPin(sanitizePinInput(event.target.value))
                  if (errors.pin) setErrors((prev) => ({ ...prev, pin: '' }))
                }}
                error={errors.pin}
                leftIcon={<KeyRound size={16} />}
                required
              />

              <Input
                label="Confirm new PIN"
                name="confirmPin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                placeholder="••••"
                value={confirmPin}
                onChange={(event) => {
                  setConfirmPin(sanitizePinInput(event.target.value))
                  if (errors.confirmPin) setErrors((prev) => ({ ...prev, confirmPin: '' }))
                }}
                error={errors.confirmPin}
                leftIcon={<Lock size={16} />}
                required
              />

              <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
                {submitting ? 'Validating...' : 'Complete demo PIN setup'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}

export default PinSetupPage

import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileBadge2,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react'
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
import {
  validateCardNumber,
  validateConfirmPin,
  validateDocumentNumber,
  validatePin,
  validateTemporaryPin,
} from '../../utils/validators'
import './PinSetupPage.css'

/**
 * Dynamic first-time PIN setup page (route: /cards/:id/setup-pin).
 *
 * SECURITY GUARANTEES:
 * - Loads the card dynamically by ID from the authenticated customer's cards.
 * - Submits to PUT /api/cards/change-pin and immediately clears all sensitive state.
 * - PIN values are never logged or written to localStorage/sessionStorage.
 */
function PinSetupPage() {
  const { id } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const { cards, isLoading, setupCardPin } = useApplications()
  const { showToast } = useToast()

  const [cardNumber, setCardNumber] = useState(
    () => location.state?.temporaryCardNumber || '',
  )
  const [temporaryPin, setTemporaryPin] = useState(
    () => location.state?.temporaryPin || '',
  )
  const [documentNumber, setDocumentNumber] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completed, setCompleted] = useState(false)

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading card details..." />
  }

  const card =
    cards.find((item) => item.id === id || item.applicationId === id) || null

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
  const sanitizeDigits = (rawValue, maxLen) => rawValue.replace(/\D/g, '').slice(0, maxLen)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isCardActive) {
      setSubmitError('PIN setup is only available for active cards.')
      return
    }

    const nextErrors = {}
    const cardErr = validateCardNumber(cardNumber)
    const tempErr = validateTemporaryPin(temporaryPin)
    const docErr = validateDocumentNumber(documentNumber)
    const pinErr = validatePin(pin)
    const confirmErr = validateConfirmPin(pin, confirmPin)

    if (cardErr) nextErrors.cardNumber = cardErr
    if (tempErr) nextErrors.temporaryPin = tempErr
    if (docErr) nextErrors.documentNumber = docErr
    if (pinErr) nextErrors.pin = pinErr
    else if (temporaryPin && pin === temporaryPin) {
      nextErrors.pin = 'New PIN must be different from your temporary PIN.'
    }
    if (confirmErr) nextErrors.confirmPin = confirmErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      await setupCardPin(card.id, {
        cardNumber,
        temporaryPin,
        documentNumber,
        newPin: pin,
        confirmPin,
      })
      // Immediately clear sensitive values from ephemeral state.
      setCardNumber('')
      setTemporaryPin('')
      setDocumentNumber('')
      setPin('')
      setConfirmPin('')
      setErrors({})
      setCompleted(true)
      showToast({
        tone: 'success',
        title: 'PIN changed successfully',
        message: 'Your first-time PIN setup is complete.',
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
        <Badge tone={card.pinConfigured ? 'accent' : 'warning'} dot>
          {card.pinConfigured ? 'PIN Configured' : 'First-Time Activation'}
        </Badge>
        <h1 className="nv-cards-title">First-Time PIN Setup</h1>
        <p className="nv-cards-subtitle">
          Verify your 16-digit card number, temporary PIN, and identity document number to set a
          new 4-digit PIN for {card.name} ({formatMaskedCardNumber(card.lastFour)}).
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
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
              {formatMaskedCardNumber(card.lastFour)} · {card.status}
            </p>
          </div>
          <FormAlert tone="info">
            <ShieldCheck
              size={14}
              style={{ display: 'inline', verticalAlign: '-2px', marginRight: '5px' }}
              aria-hidden="true"
            />
            PIN values are verified over HTTPS/API and stored only as BCrypt hashes on the server.
          </FormAlert>
        </Card>

        <Card padding="lg">
          {completed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <FormAlert tone="success" title="First-time PIN setup complete">
                <CheckCircle2
                  size={15}
                  style={{ display: 'inline', verticalAlign: '-2px', marginRight: '5px' }}
                  aria-hidden="true"
                />
                Your new 4-digit PIN is active and all sensitive inputs have been cleared from memory.
              </FormAlert>
              <Button to={ROUTES.CARDS} variant="primary">
                Return to My Cards
              </Button>
            </div>
          ) : card.pinConfigured ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <FormAlert tone="info" title="First-time PIN change already completed">
                This card&apos;s first-time PIN setup has already been completed.
              </FormAlert>
              <Button to={ROUTES.CARDS} variant="primary">
                Return to My Cards
              </Button>
            </div>
          ) : (
            <form className="nv-pin-form" onSubmit={handleSubmit} noValidate>
              {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

              <Input
                label="16-digit card number"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                maxLength={16}
                placeholder="0000123456789012"
                value={cardNumber}
                onChange={(event) => {
                  setCardNumber(sanitizeDigits(event.target.value, 16))
                  if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: '' }))
                  if (submitError) setSubmitError('')
                }}
                error={errors.cardNumber}
                leftIcon={<CreditCard size={16} />}
                required
              />

              <Input
                label="Temporary 4-digit PIN"
                name="temporaryPin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="one-time-code"
                placeholder="••••"
                value={temporaryPin}
                onChange={(event) => {
                  setTemporaryPin(sanitizeDigits(event.target.value, 4))
                  if (errors.temporaryPin) setErrors((prev) => ({ ...prev, temporaryPin: '' }))
                  if (submitError) setSubmitError('')
                }}
                error={errors.temporaryPin}
                leftIcon={<KeyRound size={16} />}
                required
              />

              <Input
                label="Identity document number"
                name="documentNumber"
                type="text"
                placeholder="ABCDE1234F"
                value={documentNumber}
                onChange={(event) => {
                  setDocumentNumber(event.target.value)
                  if (errors.documentNumber) {
                    setErrors((prev) => ({ ...prev, documentNumber: '' }))
                  }
                  if (submitError) setSubmitError('')
                }}
                error={errors.documentNumber}
                leftIcon={<FileBadge2 size={16} />}
                hint="Enter the same document number used on your application."
                required
              />

              <Input
                label="New 4-digit PIN"
                name="pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoComplete="new-password"
                placeholder="••••"
                value={pin}
                onChange={(event) => {
                  setPin(sanitizeDigits(event.target.value, 4))
                  if (errors.pin) setErrors((prev) => ({ ...prev, pin: '' }))
                  if (submitError) setSubmitError('')
                }}
                error={errors.pin}
                leftIcon={<Lock size={16} />}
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
                  setConfirmPin(sanitizeDigits(event.target.value, 4))
                  if (errors.confirmPin) setErrors((prev) => ({ ...prev, confirmPin: '' }))
                  if (submitError) setSubmitError('')
                }}
                error={errors.confirmPin}
                leftIcon={<Lock size={16} />}
                required
              />

              <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
                {submitting ? 'Updating PIN...' : 'Complete PIN setup'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}

export default PinSetupPage

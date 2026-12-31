import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import { Button, Card, FormAlert, Input } from '../../components/common'
import * as authService from '../../services/authService'
import { ROUTES } from '../../utils/constants'
import { validateEmail } from '../../utils/validators'
import './AuthPages.css'

/**
 * Forgot password request page (route: /forgot-password).
 * Honestly discloses demo mode so users never assume an email was sent.
 */
function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedResult, setSubmittedResult] = useState(null)
  const [submitError, setSubmitError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const emailErr = validateEmail(email)
    if (emailErr) {
      setError(emailErr)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await authService.requestPasswordReset({ email })
      setSubmittedResult(result)
    } catch (err) {
      setSubmitError(err.message || 'Could not process your request right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card padding="lg" className="nv-auth-card">
      <div className="nv-auth-header">
        <h1 className="nv-auth-title">Reset your password</h1>
        <p className="nv-auth-subtitle">
          Enter the email address associated with your NIVORA account for recovery instructions.
        </p>
      </div>

      {submittedResult ? (
        <div>
          <FormAlert tone="info" title="Demo mode — no email was sent">
            Recovery instructions for <strong>{submittedResult.email}</strong> are
            simulated here because the Spring Boot email service is not connected yet.
            When connected, a single-use reset link will be delivered to verified accounts.
          </FormAlert>

          <div className="nv-auth-success-actions">
            <Button
              to={ROUTES.RESET_PASSWORD}
              variant="primary"
              fullWidth
              rightIcon={<ArrowRight size={16} aria-hidden="true" />}
            >
              Preview reset password screen
            </Button>
            <Button
              to={ROUTES.LOGIN}
              variant="secondary"
              fullWidth
              leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
            >
              Back to sign in
            </Button>
          </div>
        </div>
      ) : (
        <form className="nv-auth-form" onSubmit={handleSubmit} noValidate>
          {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
            }}
            error={error}
            leftIcon={<Mail size={16} />}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
          >
            {submitting ? 'Submitting request...' : 'Continue'}
          </Button>
        </form>
      )}

      <p className="nv-auth-footer">
        Remembered your password?{' '}
        <Link to={ROUTES.LOGIN} className="nv-auth-inline-link">
          Back to sign in
        </Link>
      </p>
    </Card>
  )
}

export default ForgotPasswordPage

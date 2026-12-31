import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import { Button, Card, FormAlert, Input } from '../../components/common'
import * as authService from '../../services/authService'
import { ROUTES } from '../../utils/constants'
import { validateEmail } from '../../utils/validators'
import './AuthPages.css'

/**
 * Forgot password request page (route: /forgot-password).
 * Initiates recovery via POST /api/auth/forgot-password and passes the
 * user's registered security questions to /reset-password.
 */
function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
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
      navigate(ROUTES.RESET_PASSWORD, {
        state: {
          email: result.email || email.trim().toLowerCase(),
          securityQuestions: result.securityQuestions || [],
        },
      })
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
          Enter your registered email address to retrieve your security recovery questions.
        </p>
      </div>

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
            if (submitError) setSubmitError('')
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
          rightIcon={<ArrowRight size={16} aria-hidden="true" />}
        >
          {submitting ? 'Checking account...' : 'Continue to recovery'}
        </Button>
      </form>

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

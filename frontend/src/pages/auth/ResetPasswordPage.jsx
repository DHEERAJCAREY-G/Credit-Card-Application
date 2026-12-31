import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock } from 'lucide-react'
import {
  Button,
  Card,
  FormAlert,
  Input,
  PasswordStrength,
} from '../../components/common'
import * as authService from '../../services/authService'
import { ROUTES } from '../../utils/constants'
import {
  validateConfirmPassword,
  validateStrongPassword,
} from '../../utils/validators'
import './AuthPages.css'

/**
 * Reset password page (route: /reset-password).
 */
function ResetPasswordPage() {
  const [values, setValues] = useState({
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    const passwordErr = validateStrongPassword(values.password)
    const confirmErr = validateConfirmPassword(values.password, values.confirmPassword)

    if (passwordErr) nextErrors.password = passwordErr
    if (confirmErr) nextErrors.confirmPassword = confirmErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      await authService.resetPassword()
      setCompleted(true)
      setValues({ password: '', confirmPassword: '' })
    } catch (err) {
      setSubmitError(err.message || 'Unable to reset password right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card padding="lg" className="nv-auth-card">
      <div className="nv-auth-header">
        <h1 className="nv-auth-title">Set a new password</h1>
        <p className="nv-auth-subtitle">
          Choose a strong password that you have not used on another banking account.
        </p>
      </div>

      {completed ? (
        <div>
          <FormAlert tone="success" title="Password validated (demo mode)">
            Your new password met all security checks and was not stored client-side.
            Once connected to the Spring Boot backend, this action will update your account
            credentials securely.
          </FormAlert>

          <div className="nv-auth-success-actions">
            <Button
              to={ROUTES.LOGIN}
              variant="primary"
              fullWidth
              leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
            >
              Return to sign in
            </Button>
          </div>
        </div>
      ) : (
        <form className="nv-auth-form" onSubmit={handleSubmit} noValidate>
          {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

          <Input
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a new password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            leftIcon={<Lock size={16} />}
            showPasswordToggle
            required
          />

          <PasswordStrength password={values.password} />

          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            leftIcon={<Lock size={16} />}
            showPasswordToggle
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
          >
            {submitting ? 'Updating password...' : 'Update password'}
          </Button>
        </form>
      )}

      <p className="nv-auth-footer">
        <Link to={ROUTES.LOGIN} className="nv-auth-inline-link">
          Back to sign in
        </Link>
      </p>
    </Card>
  )
}

export default ResetPasswordPage

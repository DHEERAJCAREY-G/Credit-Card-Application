import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, KeyRound, Lock, Mail, ShieldQuestion } from 'lucide-react'
import {
  Button,
  Card,
  FormAlert,
  Input,
  PasswordStrength,
} from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import * as authService from '../../services/authService'
import { ROUTES, SECURITY_QUESTION_LABELS } from '../../utils/constants'
import {
  validateConfirmPassword,
  validateEmail,
  validateStrongPassword,
} from '../../utils/validators'
import './AuthPages.css'

/**
 * Reset password page (route: /reset-password).
 * Verifies either security recovery answers or current credentials via POST /api/auth/reset-password.
 */
function ResetPasswordPage() {
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()

  const initialEmail = location.state?.email || user?.email || ''
  const initialQuestions = Array.isArray(location.state?.securityQuestions)
    ? location.state.securityQuestions
    : []

  const [mode, setMode] = useState(
    initialQuestions.length > 0 ? 'recovery' : isAuthenticated ? 'credentials' : 'recovery',
  )
  const [email, setEmail] = useState(initialEmail)
  const [questions, setQuestions] = useState(initialQuestions)
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(initialQuestions.map((q) => [q, ''])),
  )
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleLoadQuestions = async () => {
    const emailErr = validateEmail(email)
    if (emailErr) {
      setErrors((prev) => ({ ...prev, email: emailErr }))
      return
    }

    setLoadingQuestions(true)
    setSubmitError('')
    try {
      const result = await authService.requestPasswordReset({ email })
      const loadedQuestions = result.securityQuestions || []
      setQuestions(loadedQuestions)
      setAnswers(Object.fromEntries(loadedQuestions.map((q) => [q, ''])))
      setErrors((prev) => ({ ...prev, email: '' }))
    } catch (err) {
      setSubmitError(err.message || 'Unable to retrieve security questions.')
    } finally {
      setLoadingQuestions(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!isAuthenticated || email.trim()) {
      const emailErr = validateEmail(email)
      if (emailErr) nextErrors.email = emailErr
    }

    if (mode === 'credentials') {
      if (!currentPassword) {
        nextErrors.currentPassword = 'Please enter your current password.'
      }
    } else if (questions.length === 0) {
      nextErrors.email =
        nextErrors.email || 'Load your security questions first using your email.'
    } else {
      questions.forEach((question) => {
        if (!String(answers[question] || '').trim()) {
          nextErrors[`answer_${question}`] = 'Please provide an answer.'
        }
      })
    }

    const passwordErr = validateStrongPassword(newPassword)
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword)
    if (passwordErr) nextErrors.newPassword = passwordErr
    if (confirmErr) nextErrors.confirmPassword = confirmErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      await authService.resetPassword({
        email: email.trim() ? email.trim().toLowerCase() : undefined,
        currentPassword: mode === 'credentials' ? currentPassword : undefined,
        securityAnswers:
          mode === 'recovery'
            ? questions.map((question) => ({
                question,
                answer: answers[question],
              }))
            : undefined,
        newPassword,
        confirmPassword,
      })
      setCompleted(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setAnswers({})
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
          Verify your identity with your security questions or current password to update your login password.
        </p>
      </div>

      {completed ? (
        <div>
          <FormAlert tone="success" title="Password updated">
            Your password has been updated securely. You can now sign in with your new password.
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

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              type="button"
              size="sm"
              variant={mode === 'recovery' ? 'primary' : 'outline'}
              onClick={() => {
                setMode('recovery')
                setErrors({})
                setSubmitError('')
              }}
            >
              Security questions
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'credentials' ? 'primary' : 'outline'}
              onClick={() => {
                setMode('credentials')
                setErrors({})
                setSubmitError('')
              }}
            >
              Current password
            </Button>
          </div>

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
              if (submitError) setSubmitError('')
            }}
            error={errors.email}
            leftIcon={<Mail size={16} />}
            required={!isAuthenticated}
          />

          {mode === 'recovery' && questions.length === 0 && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={loadingQuestions}
              onClick={handleLoadQuestions}
            >
              {loadingQuestions ? 'Loading questions...' : 'Load security questions'}
            </Button>
          )}

          {mode === 'recovery' &&
            questions.map((question) => (
              <Input
                key={question}
                label={SECURITY_QUESTION_LABELS[question] || question}
                name={`answer_${question}`}
                type="text"
                placeholder="Enter your answer"
                value={answers[question] || ''}
                onChange={(event) => {
                  const value = event.target.value
                  setAnswers((prev) => ({ ...prev, [question]: value }))
                  if (errors[`answer_${question}`]) {
                    setErrors((prev) => ({ ...prev, [`answer_${question}`]: '' }))
                  }
                }}
                error={errors[`answer_${question}`]}
                leftIcon={<ShieldQuestion size={16} />}
                required
              />
            ))}

          {mode === 'credentials' && (
            <Input
              label="Current password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your current password"
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value)
                if (errors.currentPassword) {
                  setErrors((prev) => ({ ...prev, currentPassword: '' }))
                }
              }}
              error={errors.currentPassword}
              leftIcon={<KeyRound size={16} />}
              showPasswordToggle
              required
            />
          )}

          <Input
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Create a new password (12+ chars)"
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value)
              if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: '' }))
            }}
            error={errors.newPassword}
            leftIcon={<Lock size={16} />}
            showPasswordToggle
            required
          />

          <PasswordStrength password={newPassword} />

          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: '' }))
              }
            }}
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

      {!completed && (
        <p className="nv-auth-footer">
          <Link to={ROUTES.LOGIN} className="nv-auth-inline-link">
            Back to sign in
          </Link>
        </p>
      )}
    </Card>
  )
}

export default ResetPasswordPage

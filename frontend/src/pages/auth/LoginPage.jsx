import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, Sparkles } from 'lucide-react'
import { Button, Card, FormAlert, Input } from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { APP_CONFIG } from '../../services/config'
import { DEMO_CUSTOMER } from '../../services/mock/mockData'
import { ROUTES } from '../../utils/constants'
import { validateEmail, validateLoginPassword } from '../../utils/validators'
import './AuthPages.css'

/**
 * Customer sign-in page (route: /login).
 */
function LoginPage() {
  const { login, isLoading } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from || ROUTES.DASHBOARD

  const [values, setValues] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState(null)

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (statusMessage) setStatusMessage(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    const emailErr = validateEmail(values.email)
    const passwordErr = validateLoginPassword(values.password)
    if (emailErr) nextErrors.email = emailErr
    if (passwordErr) nextErrors.password = passwordErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    try {
      const signedInUser = await login({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      })
      setStatusMessage({
        tone: 'success',
        text: `Welcome back, ${signedInUser.fullName}. Redirecting to your dashboard...`,
      })
      showToast({
        tone: 'success',
        title: 'Signed in',
        message: `Welcome back, ${signedInUser.fullName}.`,
      })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setStatusMessage({
        tone: 'error',
        text: error.message || 'Unable to sign in right now. Please try again.',
      })
    }
  }

  const handleDemoSignIn = async () => {
    setErrors({})
    setStatusMessage(null)
    try {
      const demoUser = await login({
        email: DEMO_CUSTOMER.email,
        rememberMe: false,
        useDemoProfile: true,
      })
      showToast({
        tone: 'info',
        title: 'Demo session started',
        message: `Exploring NIVORA with synthetic profile ${demoUser.fullName}.`,
      })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setStatusMessage({
        tone: 'error',
        text: error.message || 'Unable to start demo session.',
      })
    }
  }

  return (
    <Card padding="lg" className="nv-auth-card">
      <div className="nv-auth-header">
        <h1 className="nv-auth-title">Welcome back</h1>
        <p className="nv-auth-subtitle">
          Sign in to review your credit card applications, score tier, and approved cards.
        </p>
      </div>

      <form className="nv-auth-form" onSubmit={handleSubmit} noValidate>
        {statusMessage && (
          <FormAlert tone={statusMessage.tone}>{statusMessage.text}</FormAlert>
        )}

        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          leftIcon={<Mail size={16} />}
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          leftIcon={<Lock size={16} />}
          showPasswordToggle
          required
          labelAction={
            <Link to={ROUTES.FORGOT_PASSWORD} className="nv-auth-inline-link">
              Forgot password?
            </Link>
          }
        />

        <div className="nv-auth-row">
          <label className="nv-checkbox">
            <input
              type="checkbox"
              name="rememberMe"
              checked={values.rememberMe}
              onChange={handleChange}
            />
            <span>Remember me on this device</span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          rightIcon={<ArrowRight size={17} aria-hidden="true" />}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      {APP_CONFIG.useMockData && (
        <>
          <div className="nv-auth-divider">or preview with demo data</div>
          <div className="nv-auth-demo-box">
            <p className="nv-auth-demo-box__text">
              Backend authentication is not connected yet. Explore the full dashboard
              using the synthetic demo profile ({DEMO_CUSTOMER.fullName}) — no real
              credentials are stored or required.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              fullWidth
              disabled={isLoading}
              leftIcon={<Sparkles size={15} aria-hidden="true" />}
              onClick={handleDemoSignIn}
            >
              Continue with synthetic demo profile
            </Button>
          </div>
        </>
      )}

      <p className="nv-auth-footer">
        New to NIVORA?{' '}
        <Link to={ROUTES.SIGNUP} className="nv-auth-inline-link">
          Create an account
        </Link>
      </p>
    </Card>
  )
}

export default LoginPage

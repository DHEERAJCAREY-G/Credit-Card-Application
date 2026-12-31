import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react'
import {
  Button,
  Card,
  FormAlert,
  Input,
  PasswordStrength,
} from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { ROUTES } from '../../utils/constants'
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateMobile,
  validateStrongPassword,
} from '../../utils/validators'
import './AuthPages.css'

/**
 * Customer registration page (route: /signup).
 */
function SignupPage() {
  const { signup, isLoading } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState(null)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (statusMessage) setStatusMessage(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = {}
    const nameErr = validateFullName(values.fullName)
    const emailErr = validateEmail(values.email)
    const mobileErr = validateMobile(values.mobile)
    const passwordErr = validateStrongPassword(values.password)
    const confirmErr = validateConfirmPassword(values.password, values.confirmPassword)

    if (nameErr) nextErrors.fullName = nameErr
    if (emailErr) nextErrors.email = emailErr
    if (mobileErr) nextErrors.mobile = mobileErr
    if (passwordErr) nextErrors.password = passwordErr
    if (confirmErr) nextErrors.confirmPassword = confirmErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    try {
      const user = await signup({
        fullName: values.fullName,
        email: values.email,
        mobile: values.mobile,
      })
      setStatusMessage({
        tone: 'success',
        text: `Account created for ${user.fullName}. Redirecting to your dashboard...`,
      })
      showToast({
        tone: 'success',
        title: 'Account created',
        message: 'Welcome to NIVORA. Your customer workspace is ready.',
      })
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (error) {
      setStatusMessage({
        tone: 'error',
        text: error.message || 'Could not create your account. Please try again.',
      })
    }
  }

  return (
    <Card padding="lg" className="nv-auth-card">
      <div className="nv-auth-header">
        <h1 className="nv-auth-title">Create your account</h1>
        <p className="nv-auth-subtitle">
          Open your NIVORA profile to start and track your credit card application.
        </p>
      </div>

      <form className="nv-auth-form" onSubmit={handleSubmit} noValidate>
        {statusMessage && (
          <FormAlert tone={statusMessage.tone}>{statusMessage.text}</FormAlert>
        )}

        <Input
          label="Full name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Priya Nair"
          value={values.fullName}
          onChange={handleChange}
          error={errors.fullName}
          leftIcon={<User size={16} />}
          required
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.in"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          leftIcon={<Mail size={16} />}
          required
        />

        <Input
          label="Mobile number (+91)"
          name="mobile"
          type="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          value={values.mobile}
          onChange={handleChange}
          error={errors.mobile}
          leftIcon={<Phone size={16} />}
          hint="Enter your 10-digit Indian mobile number for application updates."
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          leftIcon={<Lock size={16} />}
          showPasswordToggle
          required
        />

        <PasswordStrength password={values.password} />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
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
          loading={isLoading}
          rightIcon={<ArrowRight size={17} aria-hidden="true" />}
        >
          {isLoading ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="nv-auth-footer">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="nv-auth-inline-link">
          Sign in
        </Link>
      </p>
    </Card>
  )
}

export default SignupPage

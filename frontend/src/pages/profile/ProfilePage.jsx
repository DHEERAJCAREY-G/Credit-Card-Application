import { useState } from 'react'
import { Briefcase, MapPin, PencilLine, Save, User, X } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  FormAlert,
  Input,
  Select,
} from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { EMPLOYMENT_OPTIONS } from '../../services/mock/mockData'
import { validateProfileForm } from '../../utils/validators'
import './ProfilePage.css'

function mapUserToForm(user) {
  return {
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    mobile: user?.mobile ?? '',
    addressLine: user?.addressLine ?? '',
    city: user?.city ?? '',
    state: user?.state ?? '',
    postalCode: user?.postalCode ?? '',
    country: user?.country ?? 'United States',
    employmentStatus: user?.employmentStatus ?? '',
    employerName: user?.employerName ?? '',
    jobTitle: user?.jobTitle ?? '',
    annualIncome:
      user?.annualIncome === '' || user?.annualIncome === undefined
        ? ''
        : String(user.annualIncome),
  }
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'NV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Customer profile viewing and editing interface (route: /profile).
 */
function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { showToast } = useToast()

  const [isEditing, setIsEditing] = useState(false)
  const [values, setValues] = useState(() => mapUserToForm(user))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)

  const handleStartEdit = () => {
    setValues(mapUserToForm(user))
    setErrors({})
    setStatusMessage(null)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setValues(mapUserToForm(user))
    setErrors({})
    setStatusMessage(null)
    setIsEditing(false)
  }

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

    const validationErrors = validateProfileForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatusMessage({
        tone: 'error',
        text: 'Please correct the highlighted fields before saving.',
      })
      return
    }

    setSaving(true)
    setStatusMessage(null)
    try {
      await updateProfile(values)
      setIsEditing(false)
      setStatusMessage({
        tone: 'success',
        text: 'Your profile information has been saved for this demo session.',
      })
      showToast({
        tone: 'success',
        title: 'Profile updated',
        message: 'Changes saved successfully.',
      })
    } catch (error) {
      setStatusMessage({
        tone: 'error',
        text: error.message || 'Unable to save profile changes right now.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="nv-profile">
      {/* Header Summary Card */}
      <Card padding="lg" className="nv-profile-header">
        <div className="nv-profile-identity">
          <span className="nv-profile-avatar" aria-hidden="true">
            {getInitials(user?.fullName)}
          </span>
          <div>
            <h1 className="nv-profile-name">{user?.fullName || 'Customer Profile'}</h1>
            <p className="nv-profile-email">{user?.email}</p>
            <div className="nv-profile-badges">
              <Badge tone="neutral">
                Member since {user?.memberSince || '2026'}
              </Badge>
              {user?.isDemoAccount && (
                <Badge tone="warning" dot>
                  Synthetic Demo Profile
                </Badge>
              )}
            </div>
          </div>
        </div>

        {!isEditing && (
          <Button
            type="button"
            variant="secondary"
            leftIcon={<PencilLine size={16} aria-hidden="true" />}
            onClick={handleStartEdit}
          >
            Edit profile
          </Button>
        )}
      </Card>

      {statusMessage && (
        <FormAlert tone={statusMessage.tone}>{statusMessage.text}</FormAlert>
      )}

      <form className="nv-profile-form" onSubmit={handleSubmit} noValidate>
        {/* Personal & Contact */}
        <Card padding="lg">
          <div className="nv-profile-section-header">
            <h2 className="nv-profile-section-title">Personal &amp; Contact Information</h2>
            <p className="nv-profile-section-desc">
              Used to identify your account and deliver application updates.
            </p>
          </div>

          <div className="nv-profile-grid">
            <Input
              label="Full name"
              name="fullName"
              value={values.fullName}
              onChange={handleChange}
              error={errors.fullName}
              disabled={!isEditing || saving}
              leftIcon={<User size={16} />}
              required
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              disabled={!isEditing || saving}
              required
            />

            <Input
              label="Mobile number"
              name="mobile"
              type="tel"
              value={values.mobile}
              onChange={handleChange}
              error={errors.mobile}
              disabled={!isEditing || saving}
              placeholder="+1 (555) 010-2040"
              required
            />
          </div>
        </Card>

        {/* Residential Address */}
        <Card padding="lg">
          <div className="nv-profile-section-header">
            <h2 className="nv-profile-section-title">Residential Address</h2>
            <p className="nv-profile-section-desc">
              <MapPin
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }}
                aria-hidden="true"
              />
              Synthetic demo address shown when exploring the demo profile.
            </p>
          </div>

          <div className="nv-profile-grid">
            <div className="nv-profile-grid__full">
              <Input
                label="Street address"
                name="addressLine"
                value={values.addressLine}
                onChange={handleChange}
                error={errors.addressLine}
                disabled={!isEditing || saving}
                placeholder="480 Market Street, Apt 12B"
                required
              />
            </div>

            <Input
              label="City"
              name="city"
              value={values.city}
              onChange={handleChange}
              error={errors.city}
              disabled={!isEditing || saving}
              placeholder="San Francisco"
              required
            />

            <Input
              label="State / Province"
              name="state"
              value={values.state}
              onChange={handleChange}
              error={errors.state}
              disabled={!isEditing || saving}
              placeholder="CA"
              required
            />

            <Input
              label="Postal code"
              name="postalCode"
              value={values.postalCode}
              onChange={handleChange}
              error={errors.postalCode}
              disabled={!isEditing || saving}
              placeholder="94105"
              required
            />

            <Input
              label="Country"
              name="country"
              value={values.country}
              onChange={handleChange}
              disabled={!isEditing || saving}
            />
          </div>
        </Card>

        {/* Employment Details */}
        <Card padding="lg">
          <div className="nv-profile-section-header">
            <h2 className="nv-profile-section-title">Employment &amp; Income Details</h2>
            <p className="nv-profile-section-desc">
              <Briefcase
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }}
                aria-hidden="true"
              />
              Final credit scoring is always computed server-side by Spring Boot.
            </p>
          </div>

          <div className="nv-profile-grid">
            <Select
              label="Employment status"
              name="employmentStatus"
              options={EMPLOYMENT_OPTIONS}
              value={values.employmentStatus}
              onChange={handleChange}
              error={errors.employmentStatus}
              disabled={!isEditing || saving}
              required
            />

            <Input
              label="Employer / company"
              name="employerName"
              value={values.employerName}
              onChange={handleChange}
              error={errors.employerName}
              disabled={!isEditing || saving}
              placeholder="Company name"
              required
            />

            <Input
              label="Job title"
              name="jobTitle"
              value={values.jobTitle}
              onChange={handleChange}
              disabled={!isEditing || saving}
              placeholder="Role or title"
            />

            <Input
              label="Annual income (USD)"
              name="annualIncome"
              type="number"
              min="0"
              step="1000"
              value={values.annualIncome}
              onChange={handleChange}
              error={errors.annualIncome}
              disabled={!isEditing || saving}
              placeholder="120000"
              required
            />
          </div>
        </Card>

        {isEditing && (
          <div className="nv-profile-actions">
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              leftIcon={<X size={16} aria-hidden="true" />}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={saving}
              leftIcon={<Save size={16} aria-hidden="true" />}
            >
              {saving ? 'Saving changes...' : 'Save changes'}
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ProfilePage

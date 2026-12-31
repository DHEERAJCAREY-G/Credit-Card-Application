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
import { INDIAN_STATES_AND_UTS } from '../../utils/indianLocations'
import { validateProfileForm } from '../../utils/validators'
import './ProfilePage.css'

function mapUserToForm(user) {
  return {
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    mobile: user?.mobile ?? '',
    houseFlatNumber: user?.houseFlatNumber ?? '',
    streetArea: user?.streetArea ?? '',
    city: user?.city ?? '',
    state: user?.state ?? '',
    pinCode: user?.pinCode ?? '',
    country: user?.country ?? 'India',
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
 * Customer profile viewing and editing interface localized for India (route: /profile).
 */
function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { showToast } = useToast()

  const [isEditing, setIsEditing] = useState(false)
  const [draftValues, setDraftValues] = useState(() => mapUserToForm(user))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)

  const values = isEditing ? draftValues : mapUserToForm(user)

  const handleStartEdit = () => {
    setDraftValues(mapUserToForm(user))
    setErrors({})
    setStatusMessage(null)
    setIsEditing(true)
  }

  const handleCancel = () => {
    setDraftValues(mapUserToForm(user))
    setErrors({})
    setStatusMessage(null)
    setIsEditing(false)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setDraftValues((prev) => ({ ...prev, [name]: value }))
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
        text: 'Please fix the highlighted fields before saving.',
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
        text: 'Your profile details have been saved to your account.',
      })
      showToast({
        tone: 'success',
        title: 'Profile saved',
        message: 'Your changes have been updated.',
      })
    } catch (error) {
      setStatusMessage({
        tone: 'error',
        text: error.message || 'We could not save your changes right now. Please try again.',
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
            <h1 className="nv-profile-name">{user?.fullName || 'My Profile'}</h1>
            <p className="nv-profile-email">{user?.email}</p>
            <div className="nv-profile-badges">
              <Badge tone="neutral">
                Member since {user?.memberSince || '2026'}
              </Badge>
              {user?.isDemoAccount && (
                <Badge tone="warning" dot>
                  Demo Profile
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
            <h2 className="nv-profile-section-title">Your personal details</h2>
            <p className="nv-profile-section-desc">
              We use these details to identify your account and send application updates.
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
              disabled
              hint="Your sign-in email cannot be changed."
              required
            />

            <Input
              label="Mobile number (+91)"
              name="mobile"
              type="tel"
              value={values.mobile}
              onChange={handleChange}
              error={errors.mobile}
              disabled={!isEditing || saving}
              placeholder="+91 98765 43210"
              hint="10-digit Indian mobile number."
              required
            />
          </div>
        </Card>

        {/* Indian Home Address */}
        <Card padding="lg">
          <div className="nv-profile-section-header">
            <h2 className="nv-profile-section-title">Your home address</h2>
            <p className="nv-profile-section-desc">
              <MapPin
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }}
                aria-hidden="true"
              />
              Where we can reach you and send your physical card.
            </p>
          </div>

          <div className="nv-profile-grid">
            <Input
              label="House / Flat number"
              name="houseFlatNumber"
              value={values.houseFlatNumber}
              onChange={handleChange}
              error={errors.houseFlatNumber}
              disabled={!isEditing || saving}
              placeholder="Flat 402, Lotus Residency"
              required
            />

            <Input
              label="Street / Area"
              name="streetArea"
              value={values.streetArea}
              onChange={handleChange}
              error={errors.streetArea}
              disabled={!isEditing || saving}
              placeholder="100 Feet Road, Indiranagar"
              required
            />

            <Input
              label="City"
              name="city"
              value={values.city}
              onChange={handleChange}
              error={errors.city}
              disabled={!isEditing || saving}
              placeholder="Bengaluru"
              required
            />

            <Select
              label="State / Union Territory"
              name="state"
              options={INDIAN_STATES_AND_UTS}
              placeholder="Select state"
              value={values.state}
              onChange={handleChange}
              error={errors.state}
              disabled={!isEditing || saving}
              required
            />

            <Input
              label="PIN code"
              name="pinCode"
              inputMode="numeric"
              maxLength={6}
              value={values.pinCode}
              onChange={handleChange}
              error={errors.pinCode}
              disabled={!isEditing || saving}
              placeholder="560038"
              hint="6-digit Indian postal PIN code."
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

        {/* Work & Income */}
        <Card padding="lg">
          <div className="nv-profile-section-header">
            <h2 className="nv-profile-section-title">Work &amp; income details</h2>
            <p className="nv-profile-section-desc">
              <Briefcase
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }}
                aria-hidden="true"
              />
              Final credit checks are always completed by our backend server.
            </p>
          </div>

          <div className="nv-profile-grid">
            <Select
              label="What do you do?"
              name="employmentStatus"
              options={EMPLOYMENT_OPTIONS}
              placeholder="Select an option"
              value={values.employmentStatus}
              onChange={handleChange}
              error={errors.employmentStatus}
              disabled={!isEditing || saving}
              required
            />

            <Input
              label="Company, college, or business name"
              name="employerName"
              value={values.employerName}
              onChange={handleChange}
              error={errors.employerName}
              disabled={!isEditing || saving}
              placeholder="Tata Consultancy Services"
              required
            />

            <Input
              label="Role / Job title"
              name="jobTitle"
              value={values.jobTitle}
              onChange={handleChange}
              disabled={!isEditing || saving}
              placeholder="Software Engineer"
            />

            <Input
              label="Your yearly income (₹)"
              name="annualIncome"
              type="number"
              min="0"
              step="1000"
              value={values.annualIncome}
              onChange={handleChange}
              error={errors.annualIncome}
              disabled={!isEditing || saving}
              placeholder="150000"
              hint="Enter total amount in Indian Rupees (₹)."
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
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ProfilePage

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, PencilLine, Send } from 'lucide-react'
import StepProgress from '../../components/application/StepProgress'
import {
  Badge,
  Button,
  Card,
  FormAlert,
  Input,
  LoadingSpinner,
  Select,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import { useToast } from '../../hooks/useToast'
import {
  BUSINESS_REGISTRATION_OPTIONS,
  BUSINESS_TYPE_OPTIONS,
  DYNAMIC_EMPLOYMENT_TYPES,
  OCCUPATION_STATUS_OPTIONS,
  PAYMENT_FREQUENCY_OPTIONS,
  STUDY_YEAR_OPTIONS,
  getEmploymentSummaryRows,
  getFinancialSummaryRows,
} from '../../utils/applicationSchema'
import { ROUTES } from '../../utils/constants'
import { evaluateDemoEligibility } from '../../utils/eligibility'
import { formatCurrency } from '../../utils/formatters'
import {
  validateApplicationStep,
  validateCompleteApplication,
} from '../../utils/validators'
import './ApplyPage.css'

const APPLICATION_STEPS = [
  { id: 1, label: 'Personal Info' },
  { id: 2, label: 'Employment' },
  { id: 3, label: 'Financials' },
  { id: 4, label: 'Review & Submit' },
]

/**
 * Dynamic multi-step credit card application form (route: /apply).
 * Preserves all entered fields when switching employment types or steps,
 * persists non-sensitive drafts across refreshes, and routes to /apply/success/:id.
 */
function ApplyPage() {
  const {
    draft,
    isLoading,
    submitting,
    existingCreditScore,
    updateDraft,
    submitApplication,
  } = useApplications()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [currentStep, setCurrentStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')

  const values = draft

  const eligibilityPreview = useMemo(
    () =>
      evaluateDemoEligibility({
        existingCreditScore,
        applicationValues: values,
      }),
    [existingCreditScore, values],
  )

  const employmentSummaryRows = useMemo(
    () => getEmploymentSummaryRows(values),
    [values],
  )

  const financialSummaryRows = useMemo(
    () => getFinancialSummaryRows(values),
    [values],
  )

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target
    updateDraft({ [name]: type === 'checkbox' ? checked : value })

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (name === 'employmentType') {
      // Clear stale conditional errors while PRESERVING entered values!
      setErrors({})
    }
    if (submitError) setSubmitError('')
  }

  const handleNext = () => {
    const stepErrors = validateApplicationStep(currentStep, values)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      return
    }
    setErrors({})
    setCurrentStep((prev) => Math.min(4, prev + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setErrors({})
    setCurrentStep((prev) => Math.max(1, prev - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleJumpToStep = (stepId) => {
    setErrors({})
    setCurrentStep(stepId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const allErrors = validateCompleteApplication(values)
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      // Jump straight to the first incomplete step if needed
      const step1Err = Object.keys(validateApplicationStep(1, values)).length > 0
      const step2Err = Object.keys(validateApplicationStep(2, values)).length > 0
      const step3Err = Object.keys(validateApplicationStep(3, values)).length > 0
      if (step1Err) setCurrentStep(1)
      else if (step2Err) setCurrentStep(2)
      else if (step3Err) setCurrentStep(3)
      setSubmitError('Please review and complete the highlighted required fields.')
      return
    }

    setSubmitError('')
    try {
      const { application } = await submitApplication(values)
      showToast({
        tone: application.score === 50 ? 'info' : 'success',
        title: 'Demo application submitted',
        message: `Reference ${application.id} saved.`,
      })
      navigate(`/apply/success/${application.id}`, { replace: true })
    } catch (error) {
      setSubmitError(error.message || 'Unable to submit application right now.')
    }
  }

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading your application draft..." />
  }

  const renderEligibilityBanner = (title = 'Estimated Demo Eligibility') => (
    <div
      className={`nv-eligibility-preview ${
        eligibilityPreview.score === 50 ? 'nv-eligibility-preview--warning' : ''
      }`}
    >
      <div className="nv-eligibility-preview__top">
        <div>
          <Badge tone={eligibilityPreview.tone} dot>
            {title} · Score {eligibilityPreview.score}
          </Badge>
          <h3 className="nv-eligibility-preview__title" style={{ marginTop: '0.5rem' }}>
            {eligibilityPreview.score === 50
              ? 'Additional Documents Required'
              : `${eligibilityPreview.cardName} · ${formatCurrency(eligibilityPreview.creditLimit)} limit`}
          </h3>
        </div>
        {eligibilityPreview.effectiveAnnualIncome > 0 && (
          <Badge tone="neutral">
            Est. annual income: {formatCurrency(eligibilityPreview.effectiveAnnualIncome)}
          </Badge>
        )}
      </div>
      <p className="nv-eligibility-preview__reason">{eligibilityPreview.reason}</p>
      <p className="nv-eligibility-preview__disclaimer">
        Estimate only — the Spring Boot backend determines actual credit scoring, approval, and limits.
        Student status alone never determines eligibility.
      </p>
    </div>
  )

  return (
    <div className="nv-apply">
      <div className="nv-apply-header">
        <div>
          <Badge tone="warning" dot>
            Dynamic Demo Application
          </Badge>
          <h1 className="nv-apply-title">Apply for a NIVORA Credit Card</h1>
          <p className="nv-apply-subtitle">
            Your progress is automatically saved for this demo session. Employment and financial
            fields adapt dynamically to your profile while keeping entered information intact.
          </p>
        </div>
      </div>

      <StepProgress
        steps={APPLICATION_STEPS}
        currentStep={currentStep}
        onSelectStep={handleJumpToStep}
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div style={{ marginBottom: '1.25rem' }}>
              <FormAlert tone="error">{submitError}</FormAlert>
            </div>
          )}

          {/* STEP 1: Personal Information */}
          {currentStep === 1 && (
            <>
              <div className="nv-apply-section-head">
                <h2 className="nv-apply-section-title">Personal Information</h2>
                <p className="nv-apply-section-desc">
                  Pre-filled from your account profile. Edit any detail as needed.
                </p>
              </div>

              <div className="nv-apply-grid">
                <Input
                  label="Full name"
                  name="fullName"
                  value={values.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  required
                />
                <Input
                  label="Date of birth"
                  name="dateOfBirth"
                  type="date"
                  value={values.dateOfBirth}
                  onChange={handleChange}
                  error={errors.dateOfBirth}
                  hint="Must be 18 years or older."
                  required
                />
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                />
                <Input
                  label="Mobile number"
                  name="mobile"
                  type="tel"
                  value={values.mobile}
                  onChange={handleChange}
                  error={errors.mobile}
                  required
                />
                <div className="nv-apply-grid__full">
                  <Input
                    label="Street address"
                    name="address"
                    value={values.address}
                    onChange={handleChange}
                    error={errors.address}
                    required
                  />
                </div>
                <Input
                  label="City"
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  error={errors.city}
                  required
                />
                <Input
                  label="State / Province"
                  name="state"
                  value={values.state}
                  onChange={handleChange}
                  error={errors.state}
                  required
                />
                <Input
                  label="Postal code"
                  name="postalCode"
                  value={values.postalCode}
                  onChange={handleChange}
                  error={errors.postalCode}
                  required
                />
              </div>
            </>
          )}

          {/* STEP 2: Dynamic Employment Information */}
          {currentStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">Employment Information</h2>
                <p className="nv-apply-section-desc">
                  Choose your current status to show only the fields relevant to you. Switching
                  types preserves everything you have already typed.
                </p>
              </div>

              <div className="nv-apply-grid">
                <div className="nv-apply-grid__full">
                  <Select
                    label="Employment type"
                    name="employmentType"
                    options={DYNAMIC_EMPLOYMENT_TYPES}
                    placeholder="Select employment type"
                    value={values.employmentType}
                    onChange={handleChange}
                    error={errors.employmentType}
                    required
                  />
                </div>

                {/* STUDENT */}
                {values.employmentType === 'student' && (
                  <>
                    <Input
                      label="College / University name"
                      name="collegeName"
                      value={values.collegeName}
                      onChange={handleChange}
                      error={errors.collegeName}
                      placeholder="University of California, Berkeley"
                      required
                    />
                    <Input
                      label="Course / Degree"
                      name="courseDegree"
                      value={values.courseDegree}
                      onChange={handleChange}
                      error={errors.courseDegree}
                      placeholder="B.S. Computer Science"
                      required
                    />
                    <Select
                      label="Current year of study"
                      name="currentYearOfStudy"
                      options={STUDY_YEAR_OPTIONS}
                      value={values.currentYearOfStudy}
                      onChange={handleChange}
                      error={errors.currentYearOfStudy}
                      required
                    />
                    <Input
                      label="Expected graduation year"
                      name="expectedGraduationYear"
                      type="number"
                      min={new Date().getFullYear()}
                      max={new Date().getFullYear() + 10}
                      value={values.expectedGraduationYear}
                      onChange={handleChange}
                      error={errors.expectedGraduationYear}
                      placeholder="2028"
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Income source (optional)"
                        name="studentIncomeSource"
                        value={values.studentIncomeSource}
                        onChange={handleChange}
                        placeholder="Part-time internship, scholarship, freelance, family support"
                        hint="Optional — students are not assumed to have zero income."
                      />
                    </div>
                  </>
                )}

                {/* SALARIED */}
                {values.employmentType === 'salaried' && (
                  <>
                    <Input
                      label="Company name"
                      name="companyName"
                      value={values.companyName}
                      onChange={handleChange}
                      error={errors.companyName}
                      required
                    />
                    <Input
                      label="Job title"
                      name="jobTitle"
                      value={values.jobTitle}
                      onChange={handleChange}
                      error={errors.jobTitle}
                      required
                    />
                    <Input
                      label="Employment start date"
                      name="employmentStartDate"
                      type="date"
                      value={values.employmentStartDate}
                      onChange={handleChange}
                      error={errors.employmentStartDate}
                      required
                    />
                    <Input
                      label="Annual salary (USD)"
                      name="annualSalary"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualSalary}
                      onChange={handleChange}
                      error={errors.annualSalary}
                      required
                    />
                    <Input
                      label="Work experience (years)"
                      name="workExperience"
                      type="number"
                      min="0"
                      max="70"
                      step="0.5"
                      value={values.workExperience}
                      onChange={handleChange}
                      error={errors.workExperience}
                      required
                    />
                    <Select
                      label="Salary payment frequency"
                      name="salaryPaymentFrequency"
                      options={PAYMENT_FREQUENCY_OPTIONS}
                      value={values.salaryPaymentFrequency}
                      onChange={handleChange}
                      error={errors.salaryPaymentFrequency}
                      required
                    />
                  </>
                )}

                {/* SELF-EMPLOYED */}
                {values.employmentType === 'self-employed' && (
                  <>
                    <Input
                      label="Business name"
                      name="businessName"
                      value={values.businessName}
                      onChange={handleChange}
                      error={errors.businessName}
                      required
                    />
                    <Select
                      label="Business type"
                      name="businessType"
                      options={BUSINESS_TYPE_OPTIONS}
                      value={values.businessType}
                      onChange={handleChange}
                      error={errors.businessType}
                      required
                    />
                    <Select
                      label="Business registration status"
                      name="businessRegistrationStatus"
                      options={BUSINESS_REGISTRATION_OPTIONS}
                      value={values.businessRegistrationStatus}
                      onChange={handleChange}
                      error={errors.businessRegistrationStatus}
                      required
                    />
                    <Input
                      label="Years in business"
                      name="yearsInBusiness"
                      type="number"
                      min="0"
                      max="70"
                      step="0.5"
                      value={values.yearsInBusiness}
                      onChange={handleChange}
                      error={errors.yearsInBusiness}
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Annual business income (USD)"
                        name="annualBusinessIncome"
                        type="number"
                        min="0"
                        step="1000"
                        value={values.annualBusinessIncome}
                        onChange={handleChange}
                        error={errors.annualBusinessIncome}
                        required
                      />
                    </div>
                  </>
                )}

                {/* UNEMPLOYED */}
                {values.employmentType === 'unemployed' && (
                  <>
                    <div className="nv-apply-grid__full">
                      <Select
                        label="Current occupation status"
                        name="currentOccupationStatus"
                        options={OCCUPATION_STATUS_OPTIONS}
                        value={values.currentOccupationStatus}
                        onChange={handleChange}
                        error={errors.currentOccupationStatus}
                        required
                      />
                    </div>
                    <Input
                      label="Other income sources"
                      name="otherIncomeSources"
                      value={values.otherIncomeSources}
                      onChange={handleChange}
                      error={errors.otherIncomeSources}
                      placeholder="Investments, rental income, savings, pension"
                    />
                    <Input
                      label="Financial support information"
                      name="financialSupportInfo"
                      value={values.financialSupportInfo}
                      onChange={handleChange}
                      placeholder="Household support, benefits, or grant details"
                    />
                  </>
                )}
              </div>

              {values.employmentType && renderEligibilityBanner('Live Estimate')}
            </div>
          )}

          {/* STEP 3: Dynamic Financial Information */}
          {currentStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">Financial Information</h2>
                <p className="nv-apply-section-desc">
                  Tailored to your selected employment type (
                  {DYNAMIC_EMPLOYMENT_TYPES.find((o) => o.value === values.employmentType)?.label ||
                    'Not selected'}
                  ).
                </p>
              </div>

              <div className="nv-apply-grid">
                {/* STUDENT financials */}
                {values.employmentType === 'student' && (
                  <>
                    <Input
                      label="Part-time income (monthly USD)"
                      name="partTimeIncome"
                      type="number"
                      min="0"
                      step="50"
                      value={values.partTimeIncome}
                      onChange={handleChange}
                      error={errors.partTimeIncome}
                      placeholder="1200"
                    />
                    <Input
                      label="Other income (monthly USD)"
                      name="otherIncomeAmount"
                      type="number"
                      min="0"
                      step="50"
                      value={values.otherIncomeAmount}
                      onChange={handleChange}
                      error={errors.otherIncomeAmount}
                      placeholder="400"
                    />
                    <Input
                      label="Financial support (monthly USD)"
                      name="financialSupportAmount"
                      type="number"
                      min="0"
                      step="50"
                      value={values.financialSupportAmount}
                      onChange={handleChange}
                      error={errors.financialSupportAmount}
                      placeholder="800"
                    />
                    <Input
                      label="Other income sources (optional)"
                      name="otherIncomeSources"
                      value={values.otherIncomeSources}
                      onChange={handleChange}
                      placeholder="Freelance work, stipend, tutoring"
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Financial support details (optional)"
                        name="financialSupportInfo"
                        value={values.financialSupportInfo}
                        onChange={handleChange}
                        placeholder="Scholarship, grant, or household allowance"
                      />
                    </div>
                  </>
                )}

                {/* SALARIED financials */}
                {values.employmentType === 'salaried' && (
                  <>
                    <Input
                      label="Monthly salary (USD)"
                      name="monthlySalary"
                      type="number"
                      min="0"
                      step="100"
                      value={values.monthlySalary}
                      onChange={handleChange}
                      error={errors.monthlySalary}
                      required
                    />
                    <Input
                      label="Annual salary (USD)"
                      name="annualSalary"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualSalary}
                      onChange={handleChange}
                      error={errors.annualSalary}
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing monthly financial obligations (USD)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="50"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        required
                      />
                    </div>
                  </>
                )}

                {/* SELF-EMPLOYED financials */}
                {values.employmentType === 'self-employed' && (
                  <>
                    <Input
                      label="Monthly business income (USD)"
                      name="monthlyBusinessIncome"
                      type="number"
                      min="0"
                      step="100"
                      value={values.monthlyBusinessIncome}
                      onChange={handleChange}
                      error={errors.monthlyBusinessIncome}
                      required
                    />
                    <Input
                      label="Annual business income (USD)"
                      name="annualBusinessIncome"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualBusinessIncome}
                      onChange={handleChange}
                      error={errors.annualBusinessIncome}
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing monthly financial obligations (USD)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="50"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        required
                      />
                    </div>
                  </>
                )}

                {/* UNEMPLOYED financials */}
                {values.employmentType === 'unemployed' && (
                  <>
                    <Input
                      label="Other income (monthly USD)"
                      name="otherIncomeAmount"
                      type="number"
                      min="0"
                      step="50"
                      value={values.otherIncomeAmount}
                      onChange={handleChange}
                      error={errors.otherIncomeAmount}
                      placeholder="1500"
                    />
                    <Input
                      label="Financial support (monthly USD)"
                      name="financialSupportAmount"
                      type="number"
                      min="0"
                      step="50"
                      value={values.financialSupportAmount}
                      onChange={handleChange}
                      error={errors.financialSupportAmount}
                      placeholder="1200"
                    />
                    <Input
                      label="Other income sources"
                      name="otherIncomeSources"
                      value={values.otherIncomeSources}
                      onChange={handleChange}
                      placeholder="Investments, rental, pension"
                    />
                    <Input
                      label="Financial support details"
                      name="financialSupportInfo"
                      value={values.financialSupportInfo}
                      onChange={handleChange}
                      placeholder="Benefits or household support"
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing monthly financial obligations (USD)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="50"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        required
                      />
                    </div>
                  </>
                )}

                <div className="nv-apply-grid__full">
                  <Input
                    label="Number of existing credit cards"
                    name="existingCardsCount"
                    type="number"
                    min="0"
                    max="30"
                    step="1"
                    value={values.existingCardsCount}
                    onChange={handleChange}
                    error={errors.existingCardsCount}
                    hint="Holding 2 or more existing credit cards maps to demo score 300 (Gold tier estimate)."
                    required
                  />
                </div>
              </div>

              {renderEligibilityBanner('Updated Estimate')}
            </div>
          )}

          {/* STEP 4: Dynamic Review */}
          {currentStep === 4 && (
            <div className="nv-review-groups">
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">Review Your Application</h2>
                <p className="nv-apply-section-desc">
                  Only relevant, completed fields are shown. Click Edit on any section to make changes.
                </p>
              </div>

              {renderEligibilityBanner('Demo Eligibility Estimate')}

              {/* Personal summary */}
              <div className="nv-review-block">
                <div className="nv-review-block__head">
                  <h3 className="nv-review-block__title">Personal Information</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<PencilLine size={14} aria-hidden="true" />}
                    onClick={() => handleJumpToStep(1)}
                  >
                    Edit
                  </Button>
                </div>
                <dl className="nv-review-list">
                  {values.fullName && (
                    <div className="nv-review-item">
                      <dt>Full Name</dt>
                      <dd>{values.fullName}</dd>
                    </div>
                  )}
                  {values.dateOfBirth && (
                    <div className="nv-review-item">
                      <dt>Date of Birth</dt>
                      <dd>{values.dateOfBirth}</dd>
                    </div>
                  )}
                  {values.email && (
                    <div className="nv-review-item">
                      <dt>Email</dt>
                      <dd>{values.email}</dd>
                    </div>
                  )}
                  {values.mobile && (
                    <div className="nv-review-item">
                      <dt>Mobile</dt>
                      <dd>{values.mobile}</dd>
                    </div>
                  )}
                  {(values.address || values.city || values.state || values.postalCode) && (
                    <div className="nv-review-item">
                      <dt>Address</dt>
                      <dd>
                        {[values.address, values.city, values.state, values.postalCode]
                          .filter(Boolean)
                          .join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Dynamic Employment summary */}
              <div className="nv-review-block">
                <div className="nv-review-block__head">
                  <h3 className="nv-review-block__title">Employment Information</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<PencilLine size={14} aria-hidden="true" />}
                    onClick={() => handleJumpToStep(2)}
                  >
                    Edit
                  </Button>
                </div>
                <dl className="nv-review-list">
                  {employmentSummaryRows.map((row) => (
                    <div key={row.label} className="nv-review-item">
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Dynamic Financial summary */}
              <div className="nv-review-block">
                <div className="nv-review-block__head">
                  <h3 className="nv-review-block__title">Financial Information</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<PencilLine size={14} aria-hidden="true" />}
                    onClick={() => handleJumpToStep(3)}
                  >
                    Edit
                  </Button>
                </div>
                <dl className="nv-review-list">
                  {financialSummaryRows.map((row) => (
                    <div key={row.label} className="nv-review-item">
                      <dt>{row.label}</dt>
                      <dd className="tabular-nums">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="nv-confirm-box">
                <label className="nv-confirm-label">
                  <input
                    type="checkbox"
                    name="confirmed"
                    checked={Boolean(values.confirmed)}
                    onChange={handleChange}
                  />
                  <span>
                    I confirm that the information entered above is accurate and understand this
                    submission runs in synthetic demo mode.
                  </span>
                </label>
                {errors.confirmed && (
                  <p className="nv-field__error" role="alert">
                    {errors.confirmed}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step navigation */}
          <div className="nv-apply-nav">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
                onClick={handleBack}
              >
                Previous
              </Button>
            ) : (
              <Button to={ROUTES.DASHBOARD} variant="ghost">
                Cancel
              </Button>
            )}

            {currentStep < 4 ? (
              <Button
                type="button"
                variant="primary"
                rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                onClick={handleNext}
              >
                Next step
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                rightIcon={<Send size={16} aria-hidden="true" />}
              >
                {submitting ? 'Submitting...' : 'Submit application'}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}

export default ApplyPage

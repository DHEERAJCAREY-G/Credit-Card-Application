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
  formatFullIndianAddress,
  getEmploymentSummaryRows,
  getFinancialSummaryRows,
} from '../../utils/applicationSchema'
import { DOCUMENT_TYPE_OPTIONS, ROUTES } from '../../utils/constants'
import { evaluateDemoEligibility } from '../../utils/eligibility'
import { formatCurrency, formatIndianDate } from '../../utils/formatters'
import { INDIAN_STATES_AND_UTS } from '../../utils/indianLocations'
import {
  validateApplicationStep,
  validateCompleteApplication,
} from '../../utils/validators'
import './ApplyPage.css'

const APPLICATION_STEPS = [
  { id: 1, label: 'Your Details' },
  { id: 2, label: 'What You Do' },
  { id: 3, label: 'Your Income' },
  { id: 4, label: 'Check & Send' },
]

/**
 * Dynamic Indian-localized multi-step credit card application (route: /apply).
 * Preserves entered values when switching employment types or steps and saves
 * non-sensitive drafts across refreshes.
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
    const nextValue = type === 'checkbox' ? checked : value
    const patch = { [name]: nextValue }

    if (name === 'annualSalary') {
      const annual = Number(nextValue)
      patch.monthlySalary =
        nextValue !== '' && Number.isFinite(annual) && annual >= 0
          ? String(Math.round(annual / 12))
          : ''
    } else if (name === 'monthlySalary') {
      const monthly = Number(nextValue)
      patch.annualSalary =
        nextValue !== '' && Number.isFinite(monthly) && monthly >= 0
          ? String(Math.round(monthly * 12))
          : ''
    } else if (name === 'annualBusinessIncome') {
      const annual = Number(nextValue)
      patch.monthlyBusinessIncome =
        nextValue !== '' && Number.isFinite(annual) && annual >= 0
          ? String(Math.round(annual / 12))
          : ''
    } else if (name === 'monthlyBusinessIncome') {
      const monthly = Number(nextValue)
      patch.annualBusinessIncome =
        nextValue !== '' && Number.isFinite(monthly) && monthly >= 0
          ? String(Math.round(monthly * 12))
          : ''
    }

    updateDraft(patch)

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (name === 'employmentType') {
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
    if (currentStep !== 4 || submitting) return

    const allErrors = validateCompleteApplication(values)
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      const step1Err = Object.keys(validateApplicationStep(1, values)).length > 0
      const step2Err = Object.keys(validateApplicationStep(2, values)).length > 0
      const step3Err = Object.keys(validateApplicationStep(3, values)).length > 0
      if (step1Err) setCurrentStep(1)
      else if (step2Err) setCurrentStep(2)
      else if (step3Err) setCurrentStep(3)
      setSubmitError('Please check and fill in the highlighted fields before sending.')
      return
    }

    setSubmitError('')
    try {
      const { application } = await submitApplication(values)
      showToast({
        tone: application.score === 50 ? 'info' : 'success',
        title: 'Application submitted',
        message: `Application reference ${application.id} has been processed.`,
      })
      navigate(`/apply/success/${application.id}`, { replace: true })
    } catch (error) {
      setSubmitError(error.message || 'We could not send your application right now. Please try again.')
    }
  }

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading your saved form..." />
  }

  const renderEligibilityBanner = (title = 'Estimated Card Match') => (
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
              ? 'We need a few more documents'
              : `${eligibilityPreview.cardName} · ${formatCurrency(eligibilityPreview.creditLimit)} limit`}
          </h3>
        </div>
        {eligibilityPreview.effectiveAnnualIncome > 0 && (
          <Badge tone="neutral">
            Yearly income: {formatCurrency(eligibilityPreview.effectiveAnnualIncome)}
          </Badge>
        )}
      </div>
      <p className="nv-eligibility-preview__reason">{eligibilityPreview.reason}</p>
      <p className="nv-eligibility-preview__disclaimer">
        Estimate only — our backend server makes the final approval and credit limit decision.
        Being a student alone never decides your eligibility.
      </p>
    </div>
  )

  return (
    <div className="nv-apply">
      <div className="nv-apply-header">
        <div>
          <Badge tone="accent" dot>
            Credit Card Application (₹ INR)
          </Badge>
          <h1 className="nv-apply-title">Apply for a NIVORA Credit Card</h1>
          <p className="nv-apply-subtitle">
            Complete four short steps. Your progress is saved automatically to your account,
            and the questions adjust to what you do.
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

          {/* STEP 1: Personal Details & Indian Home Address */}
          {currentStep === 1 && (
            <>
              <div className="nv-apply-section-head">
                <h2 className="nv-apply-section-title">Your details &amp; home address</h2>
                <p className="nv-apply-section-desc">
                  Check your contact information and Indian home address below.
                </p>
              </div>

              <div className="nv-apply-grid">
                <Input
                  label="Full name"
                  name="fullName"
                  value={values.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  placeholder="Priya Nair"
                  required
                />
                <Input
                  label="Date of birth"
                  name="dateOfBirth"
                  type="date"
                  value={values.dateOfBirth}
                  onChange={handleChange}
                  error={errors.dateOfBirth}
                  hint={
                    values.dateOfBirth
                      ? `Selected: ${formatIndianDate(values.dateOfBirth)} (must be 18+)`
                      : 'Shown as DD-MM-YYYY after you pick a date. Must be 18 or older.'
                  }
                  required
                />
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="you@example.in"
                  required
                />
                <Input
                  label="Mobile number (+91)"
                  name="mobile"
                  type="tel"
                  value={values.mobile}
                  onChange={handleChange}
                  error={errors.mobile}
                  placeholder="+91 98765 43210"
                  hint="10-digit Indian mobile number."
                  required
                />
                <Input
                  label="House / Flat number"
                  name="houseFlatNumber"
                  value={values.houseFlatNumber}
                  onChange={handleChange}
                  error={errors.houseFlatNumber}
                  placeholder="Flat 402, Lotus Residency"
                  required
                />
                <Input
                  label="Street / Area"
                  name="streetArea"
                  value={values.streetArea}
                  onChange={handleChange}
                  error={errors.streetArea}
                  placeholder="100 Feet Road, Indiranagar"
                  required
                />
                <Input
                  label="City"
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  error={errors.city}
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
                  placeholder="560038"
                  hint="6-digit Indian postal PIN code."
                  required
                />
                <Input
                  label="Country"
                  name="country"
                  value={values.country}
                  onChange={handleChange}
                />
                <Select
                  label="Identity document type"
                  name="documentType"
                  options={DOCUMENT_TYPE_OPTIONS}
                  value={values.documentType}
                  onChange={handleChange}
                  error={errors.documentType}
                  required
                />
                <Input
                  label="Document number"
                  name="documentNumber"
                  value={values.documentNumber}
                  onChange={handleChange}
                  error={errors.documentNumber}
                  placeholder="ABCDE1234F"
                  hint="4–50 letters, digits, or hyphens. Needed again for first-time PIN setup."
                  required
                />
              </div>
            </>
          )}

          {/* STEP 2: Dynamic Employment */}
          {currentStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">What do you do?</h2>
                <p className="nv-apply-section-desc">
                  Choose an option to see only the questions that apply to you. Switching options
                  keeps everything you have already typed.
                </p>
              </div>

              <div className="nv-apply-grid">
                <div className="nv-apply-grid__full">
                  <Select
                    label="What do you do?"
                    name="employmentType"
                    options={DYNAMIC_EMPLOYMENT_TYPES}
                    placeholder="Choose one option"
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
                      placeholder="IIT Madras"
                      required
                    />
                    <Input
                      label="Course / Degree"
                      name="courseDegree"
                      value={values.courseDegree}
                      onChange={handleChange}
                      error={errors.courseDegree}
                      placeholder="B.Tech Computer Science"
                      required
                    />
                    <Select
                      label="Current year"
                      name="currentYearOfStudy"
                      options={STUDY_YEAR_OPTIONS}
                      value={values.currentYearOfStudy}
                      onChange={handleChange}
                      error={errors.currentYearOfStudy}
                      required
                    />
                    <Input
                      label="Expected finish year"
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
                        placeholder="Part-time job, internship stipend, scholarship, or family support"
                        hint="Optional — we never assume students have ₹0 income."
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
                      placeholder="Tata Consultancy Services"
                      required
                    />
                    <Input
                      label="Job title"
                      name="jobTitle"
                      value={values.jobTitle}
                      onChange={handleChange}
                      error={errors.jobTitle}
                      placeholder="Software Engineer"
                      required
                    />
                    <Input
                      label="When did you start?"
                      name="employmentStartDate"
                      type="date"
                      value={values.employmentStartDate}
                      onChange={handleChange}
                      error={errors.employmentStartDate}
                      hint={
                        values.employmentStartDate
                          ? `Selected: ${formatIndianDate(values.employmentStartDate)}`
                          : 'Displayed as DD-MM-YYYY.'
                      }
                      required
                    />
                    <Input
                      label="Your yearly salary (₹)"
                      name="annualSalary"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualSalary}
                      onChange={handleChange}
                      error={errors.annualSalary}
                      placeholder="150000"
                      hint="Enter total amount in Indian Rupees (₹)."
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
                      placeholder="3"
                      required
                    />
                    <Select
                      label="How often do you get paid?"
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
                      placeholder="Shree Tech Solutions"
                      required
                    />
                    <Select
                      label="Type of business"
                      name="businessType"
                      options={BUSINESS_TYPE_OPTIONS}
                      value={values.businessType}
                      onChange={handleChange}
                      error={errors.businessType}
                      required
                    />
                    <Select
                      label="Is your business registered?"
                      name="businessRegistrationStatus"
                      options={BUSINESS_REGISTRATION_OPTIONS}
                      value={values.businessRegistrationStatus}
                      onChange={handleChange}
                      error={errors.businessRegistrationStatus}
                      required
                    />
                    <Input
                      label="Years running this business"
                      name="yearsInBusiness"
                      type="number"
                      min="0"
                      max="70"
                      step="0.5"
                      value={values.yearsInBusiness}
                      onChange={handleChange}
                      error={errors.yearsInBusiness}
                      placeholder="4"
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Your yearly business income (₹)"
                        name="annualBusinessIncome"
                        type="number"
                        min="0"
                        step="1000"
                        value={values.annualBusinessIncome}
                        onChange={handleChange}
                        error={errors.annualBusinessIncome}
                        placeholder="250000"
                        hint="Enter total yearly income in Indian Rupees (₹)."
                        required
                      />
                    </div>
                  </>
                )}

                {/* CURRENTLY NOT WORKING */}
                {values.employmentType === 'unemployed' && (
                  <>
                    <div className="nv-apply-grid__full">
                      <Select
                        label="Your current status"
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
                      placeholder="Rent, pension, savings interest, investments"
                    />
                    <Input
                      label="Family or financial support details"
                      name="financialSupportInfo"
                      value={values.financialSupportInfo}
                      onChange={handleChange}
                      placeholder="Household support or regular allowance"
                    />
                  </>
                )}
              </div>

              {values.employmentType && renderEligibilityBanner('Eligibility Preview')}
            </div>
          )}

          {/* STEP 3: Dynamic Financial Details */}
          {currentStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">Your income &amp; monthly payments</h2>
                <p className="nv-apply-section-desc">
                  All amounts are in Indian Rupees (₹). Questions match what you selected:{' '}
                  <strong>
                    {DYNAMIC_EMPLOYMENT_TYPES.find((o) => o.value === values.employmentType)?.label ||
                      'Not chosen'}
                  </strong>
                  .
                </p>
              </div>

              <div className="nv-apply-grid">
                {/* STUDENT */}
                {values.employmentType === 'student' && (
                  <>
                    <Input
                      label="Part-time income (monthly ₹)"
                      name="partTimeIncome"
                      type="number"
                      min="0"
                      step="500"
                      value={values.partTimeIncome}
                      onChange={handleChange}
                      error={errors.partTimeIncome}
                      placeholder="12000"
                    />
                    <Input
                      label="Other income (monthly ₹)"
                      name="otherIncomeAmount"
                      type="number"
                      min="0"
                      step="500"
                      value={values.otherIncomeAmount}
                      onChange={handleChange}
                      error={errors.otherIncomeAmount}
                      placeholder="5000"
                    />
                    <Input
                      label="Family / scholarship support (monthly ₹)"
                      name="financialSupportAmount"
                      type="number"
                      min="0"
                      step="500"
                      value={values.financialSupportAmount}
                      onChange={handleChange}
                      error={errors.financialSupportAmount}
                      placeholder="8000"
                    />
                    <Input
                      label="Other income sources (optional)"
                      name="otherIncomeSources"
                      value={values.otherIncomeSources}
                      onChange={handleChange}
                      placeholder="Tuition, freelancing, internship stipend"
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Support details (optional)"
                        name="financialSupportInfo"
                        value={values.financialSupportInfo}
                        onChange={handleChange}
                        placeholder="Scholarship or regular allowance from family"
                      />
                    </div>
                  </>
                )}

                {/* SALARIED */}
                {values.employmentType === 'salaried' && (
                  <>
                    <Input
                      label="Monthly salary (₹)"
                      name="monthlySalary"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.monthlySalary}
                      onChange={handleChange}
                      error={errors.monthlySalary}
                      placeholder="12500"
                      required
                    />
                    <Input
                      label="Your yearly salary (₹)"
                      name="annualSalary"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualSalary}
                      onChange={handleChange}
                      error={errors.annualSalary}
                      placeholder="150000"
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing loans or monthly payments (₹)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="500"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        placeholder="0"
                        hint="Add EMIs, rent, or fixed loan payments each month (enter 0 if none)."
                        required
                      />
                    </div>
                  </>
                )}

                {/* SELF-EMPLOYED */}
                {values.employmentType === 'self-employed' && (
                  <>
                    <Input
                      label="Monthly business income (₹)"
                      name="monthlyBusinessIncome"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.monthlyBusinessIncome}
                      onChange={handleChange}
                      error={errors.monthlyBusinessIncome}
                      placeholder="20000"
                      required
                    />
                    <Input
                      label="Your yearly business income (₹)"
                      name="annualBusinessIncome"
                      type="number"
                      min="0"
                      step="1000"
                      value={values.annualBusinessIncome}
                      onChange={handleChange}
                      error={errors.annualBusinessIncome}
                      placeholder="240000"
                      required
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing loans or monthly payments (₹)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="500"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        placeholder="0"
                        hint="Add EMIs, rent, or fixed loan payments each month (enter 0 if none)."
                        required
                      />
                    </div>
                  </>
                )}

                {/* CURRENTLY NOT WORKING */}
                {values.employmentType === 'unemployed' && (
                  <>
                    <Input
                      label="Other income (monthly ₹)"
                      name="otherIncomeAmount"
                      type="number"
                      min="0"
                      step="500"
                      value={values.otherIncomeAmount}
                      onChange={handleChange}
                      error={errors.otherIncomeAmount}
                      placeholder="15000"
                    />
                    <Input
                      label="Financial support (monthly ₹)"
                      name="financialSupportAmount"
                      type="number"
                      min="0"
                      step="500"
                      value={values.financialSupportAmount}
                      onChange={handleChange}
                      error={errors.financialSupportAmount}
                      placeholder="10000"
                    />
                    <Input
                      label="Other income sources"
                      name="otherIncomeSources"
                      value={values.otherIncomeSources}
                      onChange={handleChange}
                      placeholder="Rent, pension, investments"
                    />
                    <Input
                      label="Financial support details"
                      name="financialSupportInfo"
                      value={values.financialSupportInfo}
                      onChange={handleChange}
                      placeholder="Household support or regular allowance"
                    />
                    <div className="nv-apply-grid__full">
                      <Input
                        label="Existing loans or monthly payments (₹)"
                        name="existingObligations"
                        type="number"
                        min="0"
                        step="500"
                        value={values.existingObligations}
                        onChange={handleChange}
                        error={errors.existingObligations}
                        hint="Enter 0 if you have no monthly loan payments."
                        required
                      />
                    </div>
                  </>
                )}

                <div className="nv-apply-grid__full">
                  <Input
                    label="How many credit cards do you already have?"
                    name="existingCardsCount"
                    type="number"
                    min="0"
                    max="30"
                    step="1"
                    value={values.existingCardsCount}
                    onChange={handleChange}
                    error={errors.existingCardsCount}
                    hint="Holding 2 or more existing cards maps to a credit score of 300 (Gold tier)."
                    required
                  />
                </div>
              </div>

              {renderEligibilityBanner('Updated Preview')}
            </div>
          )}

          {/* STEP 4: Check & Send */}
          {currentStep === 4 && (
            <div className="nv-review-groups">
              <div className="nv-apply-section-head" style={{ marginBottom: 0 }}>
                <h2 className="nv-apply-section-title">Check your details before sending</h2>
                <p className="nv-apply-section-desc">
                  Review your answers below. Click Edit next to any section if you want to change something.
                </p>
              </div>

              {renderEligibilityBanner('Card Match Preview')}

              {/* Personal summary */}
              <div className="nv-review-block">
                <div className="nv-review-block__head">
                  <h3 className="nv-review-block__title">Your details &amp; home address</h3>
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
                      <dt>Full name</dt>
                      <dd>{values.fullName}</dd>
                    </div>
                  )}
                  {values.dateOfBirth && (
                    <div className="nv-review-item">
                      <dt>Date of birth</dt>
                      <dd>{formatIndianDate(values.dateOfBirth)}</dd>
                    </div>
                  )}
                  {values.email && (
                    <div className="nv-review-item">
                      <dt>Email address</dt>
                      <dd>{values.email}</dd>
                    </div>
                  )}
                  {values.mobile && (
                    <div className="nv-review-item">
                      <dt>Mobile number</dt>
                      <dd>{values.mobile}</dd>
                    </div>
                  )}
                  <div className="nv-review-item">
                    <dt>Your home address</dt>
                    <dd>{formatFullIndianAddress(values)}</dd>
                  </div>
                  {values.documentType && (
                    <div className="nv-review-item">
                      <dt>Identity document</dt>
                      <dd>
                        {values.documentType}
                        {values.documentNumber ? ` · ${values.documentNumber.trim().toUpperCase()}` : ''}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Dynamic Employment summary */}
              <div className="nv-review-block">
                <div className="nv-review-block__head">
                  <h3 className="nv-review-block__title">What you do</h3>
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
                  <h3 className="nv-review-block__title">Your income &amp; monthly payments</h3>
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
                    I confirm these details are accurate and authorize NIVORA to evaluate my
                    credit card application.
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
                Back
              </Button>
            ) : (
              <Button to={ROUTES.DASHBOARD} variant="ghost">
                Cancel
              </Button>
            )}

            {currentStep < 4 ? (
              <Button
                key="next-step-btn"
                type="button"
                variant="primary"
                rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                onClick={handleNext}
              >
                Next step
              </Button>
            ) : (
              <Button
                key="submit-app-btn"
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                rightIcon={<Send size={16} aria-hidden="true" />}
              >
                {submitting ? 'Sending...' : 'Send application'}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}

export default ApplyPage

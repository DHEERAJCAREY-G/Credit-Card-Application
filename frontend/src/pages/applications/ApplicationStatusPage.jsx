import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileWarning,
  Info,
} from 'lucide-react'
import ApplicationTimeline from '../../components/application/ApplicationTimeline'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormAlert,
  LoadingSpinner,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import {
  APPLICATION_STATUS,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_TONES,
} from '../../services/mock/mockApplicationData'
import { ROUTES } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import './ApplicationStatusPage.css'

function getStatusAlert(application) {
  switch (application.status) {
    case APPLICATION_STATUS.APPROVED:
      return {
        tone: 'success',
        title: application.isEstimate ? 'Approved (demo estimate)' : 'Application approved',
        text: application.summary,
      }
    case APPLICATION_STATUS.DOCUMENTS_REQUIRED:
      return {
        tone: 'warning',
        title: 'We need a few more documents',
        text: application.summary,
      }
    case APPLICATION_STATUS.REJECTED:
      return {
        tone: 'error',
        title: 'Application not approved',
        text: application.summary,
      }
    case APPLICATION_STATUS.UNDER_REVIEW:
      return {
        tone: 'info',
        title: 'We are checking your application',
        text: application.summary,
      }
    default:
      return {
        tone: 'info',
        title: 'Waiting to start',
        text: application.summary,
      }
  }
}

/**
 * Dynamic application tracking page (route: /applications/:id).
 * Reads exclusively from the authenticated customer's persisted application records.
 */
function ApplicationStatusPage() {
  const { id } = useParams()
  const { applications, isLoading } = useApplications()

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading application status..." />
  }

  const application = applications.find(
    (app) => app.id.toLowerCase() === String(id).toLowerCase(),
  )

  if (!application) {
    return (
      <div className="nv-track">
        <Link to={ROUTES.DASHBOARD} className="nv-track-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to dashboard</span>
        </Link>
        <EmptyState
          icon={<Info size={24} />}
          title={`Application ${id} not found`}
          description="We could not locate this application reference in your account. Submit a new application or select an existing one from your dashboard."
          action={
            <Button to={ROUTES.APPLY} variant="primary" size="sm">
              Start an application
            </Button>
          }
        />
      </div>
    )
  }

  const alert = getStatusAlert(application)
  const statusTone = APPLICATION_STATUS_TONES[application.status] || 'neutral'

  const summarySections = [
    { title: 'Personal Information', rows: application.personalSummary },
    { title: 'Employment Details', rows: application.employmentSummary },
    { title: 'Financial Details', rows: application.financialSummary },
  ].filter((section) => Array.isArray(section.rows) && section.rows.length > 0)

  return (
    <div className="nv-track">
      <Link to={ROUTES.DASHBOARD} className="nv-track-back">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to dashboard</span>
      </Link>

      {/* Header Card */}
      <Card padding="lg">
        <div className="nv-track-hero">
          <div>
            <Badge tone={statusTone} dot>
              {APPLICATION_STATUS_LABELS[application.status] || application.status}
            </Badge>
            <h1 className="nv-track-title">{application.product}</h1>
            <p className="nv-track-id">Application number: {application.id}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {application.status === APPLICATION_STATUS.APPROVED && (
              <Button
                to={ROUTES.CARDS}
                variant="primary"
                size="sm"
                leftIcon={<CreditCard size={15} aria-hidden="true" />}
              >
                View My Cards
              </Button>
            )}
            <Button to={ROUTES.APPLY} variant="outline" size="sm">
              New application
            </Button>
          </div>
        </div>

        <div className="nv-track-meta">
          <div>
            <span className="nv-track-meta__label">Applicant</span>
            <span className="nv-track-meta__value">{application.applicantName}</span>
          </div>
          <div>
            <span className="nv-track-meta__label">Submitted On</span>
            <span className="nv-track-meta__value tabular-nums">{application.submittedAt}</span>
          </div>
          <div>
            <span className="nv-track-meta__label">Credit Score</span>
            <span className="nv-track-meta__value tabular-nums">
              {application.score !== null && application.score !== undefined
                ? `${application.score} / 500`
                : 'Pending evaluation'}
            </span>
          </div>
          <div>
            <span className="nv-track-meta__label">Credit Limit</span>
            <span className="nv-track-meta__value tabular-nums">
              {application.creditLimit ? formatCurrency(application.creditLimit) : 'Not issued yet'}
            </span>
          </div>
        </div>
      </Card>

      <FormAlert tone={alert.tone} title={alert.title}>
        {alert.text}
      </FormAlert>

      {/* Main Content */}
      <div className="nv-track-grid">
        <Card padding="lg">
          <h2 className="nv-track-card-title">Application Progress Timeline</h2>
          <p className="nv-track-card-subtitle">
            Last updated: {application.updatedAt || application.submittedAt}
          </p>
          <ApplicationTimeline events={application.timeline} />
        </Card>

        <div className="nv-track-side">
          <Card padding="lg">
            <h2 className="nv-track-card-title">Recommended Next Steps</h2>
            <p className="nv-track-card-subtitle">What happens from here</p>
            <ul className="nv-next-steps">
              {(application.nextSteps || []).map((step) => (
                <li key={step}>
                  <CheckCircle2 size={16} className="nv-next-steps__bullet" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </Card>

          {application.status === APPLICATION_STATUS.DOCUMENTS_REQUIRED && (
            <Card padding="lg" highlighted>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <FileWarning size={20} style={{ color: '#fbbf24' }} aria-hidden="true" />
                <h2 className="nv-track-card-title" style={{ margin: 0 }}>
                  Document Verification Guide
                </h2>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Applicants evaluated at score 50 are never automatically rejected. Keep your recent
                salary slips, bank statements, and identity proof ready for manual verification.
              </p>
            </Card>
          )}

          {application.status === APPLICATION_STATUS.APPROVED && (
            <Card padding="lg">
              <h2 className="nv-track-card-title">
                {application.firstTimeLogin === false
                  ? 'Card Activated'
                  : 'Ready to Activate Your Card?'}
              </h2>
              <p
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  marginBottom: '1rem',
                }}
              >
                {application.firstTimeLogin === false
                  ? 'Your first-time PIN setup is complete. Review your masked card details and available credit inside My Cards.'
                  : 'Review your masked card details, available credit, and complete first-time PIN setup inside My Cards.'}
              </p>
              <Button
                to={ROUTES.CARDS}
                variant="primary"
                size="sm"
                fullWidth
                rightIcon={<ArrowRight size={15} aria-hidden="true" />}
              >
                Go to My Cards
              </Button>
            </Card>
          )}
        </div>
      </div>

      {/* Submitted details snapshot (shown when present on dynamic submissions) */}
      {summarySections.length > 0 && (
        <Card padding="lg">
          <h2 className="nv-track-card-title">Submitted Application Snapshot</h2>
          <p className="nv-track-card-subtitle">
            Only relevant non-empty fields captured during submission are displayed.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {summarySections.map((section) => (
              <div key={section.title} className="nv-review-block">
                <h3 className="nv-review-block__title" style={{ marginBottom: '0.85rem' }}>
                  {section.title}
                </h3>
                <dl className="nv-review-list">
                  {section.rows.map((row) => (
                    <div key={row.label} className="nv-review-item">
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick switch across this customer's own applications when multiple exist */}
      {applications.length > 1 && (
        <div className="nv-demo-switcher" aria-label="Switch between your applications">
          <span>Your applications:</span>
          {applications.map((item) => (
            <Link
              key={item.id}
              to={`/applications/${item.id}`}
              className={`nv-demo-pill ${item.id === application.id ? 'nv-demo-pill--active' : ''}`}
            >
              {item.id} · {item.status}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default ApplicationStatusPage

import { useParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, CreditCard, FileWarning } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormAlert,
  LoadingSpinner,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import { APPLICATION_STATUS } from '../../services/mock/mockApplicationData'
import { ROUTES } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import './ApplyPage.css'

/**
 * Dedicated application submission confirmation page (route: /apply/success/:id).
 * Always reads the persisted application record by ID so refreshing never generates a new ID.
 */
function ApplicationSuccessPage() {
  const { id } = useParams()
  const { applications, isLoading } = useApplications()

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading confirmation details..." />
  }

  const application = applications.find(
    (app) => app.id.toLowerCase() === String(id).toLowerCase(),
  )

  if (!application) {
    return (
      <EmptyState
        title="Submission record not found"
        description={`No application with reference ${id} exists in your account history.`}
        action={
          <Button to={ROUTES.DASHBOARD} variant="primary" size="sm">
            Return to dashboard
          </Button>
        }
      />
    )
  }

  const isDocReview = application.status === APPLICATION_STATUS.DOCUMENTS_REQUIRED

  return (
    <Card padding="lg" className="nv-submit-success">
      <span
        className={`nv-submit-success__icon ${isDocReview ? 'nv-submit-success__icon--warning' : ''}`}
        aria-hidden="true"
      >
        {isDocReview ? <FileWarning size={30} /> : <CheckCircle2 size={30} />}
      </span>

      <Badge tone="warning" dot>
        Demo Estimate · Saved to Session
      </Badge>

      <h1 className="nv-submit-success__title">
        {isDocReview
          ? 'Application received — documents requested'
          : 'Application submitted successfully'}
      </h1>

      <p className="nv-submit-success__subtitle">
        Thank you, <strong>{application.applicantName}</strong>.{' '}
        {isDocReview
          ? 'Your estimated score of 50 is not an automatic rejection — supplemental documents are requested for manual review.'
          : `Your ${application.product} demo estimate has been recorded and a masked preview card has been added to My Cards.`}
      </p>

      <div className="nv-submit-meta">
        <div>
          <span className="nv-submit-meta__label">Application number</span>
          <span className="nv-submit-meta__value">{application.id}</span>
        </div>
        <div>
          <span className="nv-submit-meta__label">Submitted on</span>
          <span className="nv-submit-meta__value">{application.submittedAt}</span>
        </div>
        <div>
          <span className="nv-submit-meta__label">Estimated outcome</span>
          <span className="nv-submit-meta__value">
            {isDocReview
              ? 'Score 50 · More docs needed'
              : `${application.product} (${formatCurrency(application.creditLimit)})`}
          </span>
        </div>
      </div>

      <FormAlert tone="info" title="Backend source of truth">
        Final credit scoring, approval decisions, and credit limits will be determined by the
        Spring Boot backend once connected. Refreshing this page keeps reference{' '}
        <strong>{application.id}</strong> unchanged.
      </FormAlert>

      <div className="nv-submit-actions">
        <Button
          to={`/applications/${application.id}`}
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight size={17} aria-hidden="true" />}
        >
          Track application status
        </Button>
        {!isDocReview && (
          <Button
            to={ROUTES.CARDS}
            variant="secondary"
            size="lg"
            leftIcon={<CreditCard size={17} aria-hidden="true" />}
          >
            View My Cards
          </Button>
        )}
        <Button to={ROUTES.DASHBOARD} variant="outline" size="lg">
          Return to dashboard
        </Button>
      </div>
    </Card>
  )
}

export default ApplicationSuccessPage

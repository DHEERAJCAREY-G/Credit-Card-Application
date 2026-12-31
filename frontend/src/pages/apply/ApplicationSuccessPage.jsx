import { useParams } from 'react-router-dom'
import EligibilityReveal from '../../components/application/EligibilityReveal'
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingSpinner,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import { ROUTES } from '../../utils/constants'

/**
 * Application submission result page (route: /apply/success/:id).
 * Displays the interactive credit eligibility reveal driven strictly by
 * the persisted application record — never invents limits or recalculates rules.
 */
function ApplicationSuccessPage() {
  const { id } = useParams()
  const { applications, cards, isLoading, error, refreshData } = useApplications()

  if (isLoading) {
    return (
      <LoadingSpinner
        centered
        size="lg"
        label="Retrieving your application and eligibility result..."
      />
    )
  }

  if (error) {
    return (
      <ErrorState
        title="We could not load your result right now"
        description={error}
        onRetry={refreshData}
      />
    )
  }

  const application = applications.find(
    (app) => app.id.toLowerCase() === String(id).toLowerCase(),
  )

  if (!application) {
    return (
      <EmptyState
        title="Application record not found"
        description={`We could not find application number ${id} in your account. Check your dashboard or try again later.`}
        action={
          <Button to={ROUTES.DASHBOARD} variant="primary" size="sm">
            Return to dashboard
          </Button>
        }
      />
    )
  }

  const issuedCard = application.cardId
    ? cards.find((card) => card.id === application.cardId) || null
    : cards.find((card) => card.applicationId === application.id) || null

  return <EligibilityReveal application={application} issuedCard={issuedCard} />
}

export default ApplicationSuccessPage

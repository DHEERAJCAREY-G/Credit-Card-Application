import { CreditCard, FilePlus2 } from 'lucide-react'
import { CardSummaryItem } from '../../components/cards'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormAlert,
  LoadingSpinner,
} from '../../components/common'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../hooks/useAuth'
import { TIER_REFERENCE_RULES } from '../../services/mock/mockApplicationData'
import { ROUTES } from '../../utils/constants'
import './CardsPage.css'

/**
 * Dynamic credit card management page (route: /cards).
 * Displays all approved cards linked strictly to the signed-in customer.
 */
function CardsPage() {
  const { user } = useAuth()
  const { cards, isLoading, error, refreshData } = useApplications()

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading your credit cards..." />
  }

  if (error) {
    return <ErrorState description={error} onRetry={refreshData} />
  }

  return (
    <div className="nv-cards-page">
        <div className="nv-cards-header">
        <div>
          <Badge tone={cards.length > 0 ? 'accent' : 'neutral'} dot>
            {cards.length > 0 ? `${cards.length} Active Card${cards.length > 1 ? 's' : ''}` : 'Card Wallet'}
          </Badge>
          <h1 className="nv-cards-title">My Credit Cards</h1>
          <p className="nv-cards-subtitle">
            Cards shown below belong exclusively to <strong>{user?.fullName}</strong>. View masked
            details, credit limits, available credit, and complete first-time PIN setup safely.
          </p>
        </div>

        <Button
          to={ROUTES.APPLY}
          variant="primary"
          size="sm"
          leftIcon={<FilePlus2 size={15} aria-hidden="true" />}
        >
          Apply for another card
        </Button>
      </div>

      {cards.length > 0 ? (
        <div className="nv-cards-list">
          {cards.map((card) => (
            <CardSummaryItem
              key={card.id}
              card={card}
              holderName={card.cardholderName || user?.fullName || 'CARDHOLDER'}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<CreditCard size={24} />}
          title="No approved credit cards yet"
          description="Submit a credit card application to receive an approved card linked to your profile."
          action={
            <Button to={ROUTES.APPLY} variant="primary" size="sm">
              Start an application
            </Button>
          }
        />
      )}

      {/* Tier reference matrix */}
      <Card padding="lg">
        <div style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.25rem' }}>
            Score-to-Card Tier Reference
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
            The Spring Boot backend is always the ultimate source of truth for eligibility and limits.
          </p>
        </div>

        <div className="nv-rules-grid">
          {TIER_REFERENCE_RULES.map((rule) => (
            <div key={rule.score} className="nv-rule-tile">
              <div>
                <Badge tone={rule.tone}>Score {rule.score}</Badge>
              </div>
              <p className="nv-rule-tile__card">{rule.card}</p>
              <p className="nv-rule-tile__limit">{rule.limit}</p>
              <p className="nv-rule-tile__criteria">{rule.criteria}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '1rem' }}>
          <FormAlert tone="info">
            Note: Holding two or more existing credit cards maps to score 300 (Gold tier). A score
            of 50 requests additional documents and never causes an automatic rejection.
          </FormAlert>
        </div>
      </Card>
    </div>
  )
}

export default CardsPage

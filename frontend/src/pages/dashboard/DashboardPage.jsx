import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  FilePlus2,
  FileText,
  User,
  XCircle,
} from 'lucide-react'
import { InteractiveCreditCard } from '../../components/cards'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingSpinner,
} from '../../components/common'
import CreditScoreGauge from '../../components/dashboard/CreditScoreGauge'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../hooks/useAuth'
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_TONES,
} from '../../services/mock/mockApplicationData'
import { ROUTES } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import './DashboardPage.css'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/**
 * Dynamic authenticated customer dashboard (route: /dashboard).
 * Reads exclusively from AuthContext + centralized ApplicationContext.
 */
function DashboardPage() {
  const { user } = useAuth()
  const {
    applications,
    cards,
    isLoading,
    error,
    creditScoreSummary,
    applicationStats,
    recentActivity,
    refreshData,
  } = useApplications()

  if (isLoading) {
    return <LoadingSpinner centered size="lg" label="Loading your banking overview..." />
  }

  if (error) {
    return <ErrorState description={error} onRetry={refreshData} />
  }

  const firstName = user?.fullName?.split(/\s+/)[0] || 'there'
  const primaryCard = cards[0] ?? null
  const firstAppId = applications[0]?.id ?? null

  const quickActions = [
    {
      title: 'Apply for a credit card',
      description: 'Start a dynamic application tailored to your employment and financial profile.',
      to: ROUTES.APPLY,
      cta: 'Start application',
      icon: FilePlus2,
    },
    {
      title: 'Track applications',
      description: firstAppId
        ? `Check live timeline updates starting with ${firstAppId}.`
        : 'Submit an application first to unlock live status tracking.',
      to: firstAppId ? `/applications/${firstAppId}` : ROUTES.APPLY,
      cta: firstAppId ? 'Track latest' : 'Apply now',
      icon: FileText,
    },
    {
      title: 'View credit cards',
      description:
        cards.length > 0
          ? `Manage your ${cards.length} approved card${cards.length > 1 ? 's' : ''} and PIN setup.`
          : 'Approved cards and credit limits appear here once issued.',
      to: ROUTES.CARDS,
      cta: 'View My Cards',
      icon: CreditCard,
    },
    {
      title: 'Manage profile',
      description: 'Keep your contact, address, and employment details current.',
      to: ROUTES.PROFILE,
      cta: 'Edit profile',
      icon: User,
    },
  ]

  const statItems = [
    {
      label: 'Total Applications',
      value: applicationStats.total,
      hint: 'Submitted for this account',
      icon: FileText,
      tone: 'accent',
    },
    {
      label: 'Approved',
      value: applicationStats.approved,
      hint: 'Demo estimate or issued',
      icon: CheckCircle2,
      tone: 'success',
    },
    {
      label: 'Pending / Review',
      value: applicationStats.pending,
      hint: 'Includes document review',
      icon: Clock3,
      tone: 'warning',
    },
    {
      label: 'Rejected',
      value: applicationStats.rejected,
      hint: 'Score 50 is never auto-rejected',
      icon: XCircle,
      tone: 'neutral',
    },
  ]

  return (
    <div className="nv-dash">
      {/* Personalized Welcome */}
      <section className="nv-dash-welcome" aria-label="Welcome overview">
        <div>
          <Badge tone={user?.isDemoAccount ? 'warning' : 'accent'} dot>
            {user?.isDemoAccount ? 'Synthetic Demo Profile' : 'Customer Account'}
          </Badge>
          <h1 className="nv-dash-welcome__title">
            {getGreeting()}, {firstName}
          </h1>
          <p className="nv-dash-welcome__subtitle">
            {applications.length > 0
              ? `You currently have ${applications.length} application${applications.length > 1 ? 's' : ''} and ${cards.length} active card${cards.length === 1 ? '' : 's'} linked to your profile.`
              : 'Your NIVORA workspace is ready. Submit your first dynamic credit card application to receive a personalized demo eligibility estimate.'}
          </p>
        </div>

        <div className="nv-dash-welcome__actions">
          <Button
            to={ROUTES.APPLY}
            variant="primary"
            rightIcon={<ArrowRight size={16} aria-hidden="true" />}
          >
            Apply for a card
          </Button>
          <Button to={ROUTES.PROFILE} variant="secondary">
            Manage profile
          </Button>
        </div>
      </section>

      {/* Application Summary KPIs */}
      <section className="nv-stats-grid" aria-label="Application summary">
        {statItems.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} padding="md" className="nv-stat-card">
              <div>
                <p className="nv-stat-card__label">{item.label}</p>
                <p className="nv-stat-card__value tabular-nums">{item.value}</p>
                <p className="nv-stat-card__hint">{item.hint}</p>
              </div>
              <span className={`nv-stat-icon nv-stat-icon--${item.tone}`} aria-hidden="true">
                <Icon size={19} />
              </span>
            </Card>
          )
        })}
      </section>

      {/* Credit Score + Approved Card */}
      <section className="nv-dash-grid">
        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Credit Score Overview</h2>
              <p className="nv-panel-subtitle">{creditScoreSummary.lastUpdated}</p>
            </div>
            <Badge tone="neutral">Demo Scale 0–500</Badge>
          </div>

          <CreditScoreGauge
            value={creditScoreSummary.value}
            max={creditScoreSummary.max}
            category={creditScoreSummary.category}
          />

          <p className="nv-score-copy">{creditScoreSummary.explanation}</p>
        </Card>

        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Approved Credit Cards</h2>
              <p className="nv-panel-subtitle">
                {cards.length > 0
                  ? `${cards.length} card${cards.length > 1 ? 's' : ''} associated with ${user?.fullName}`
                  : 'Masked preview for account safety'}
              </p>
            </div>
            {primaryCard && (
              <Badge tone="success" dot>
                {primaryCard.status}
              </Badge>
            )}
          </div>

          {primaryCard ? (
            <div className="nv-card-showcase">
              <InteractiveCreditCard
                variant={primaryCard.variant}
                tierLabel={primaryCard.tier}
                holderName={primaryCard.cardholderName || user?.fullName || 'CARDHOLDER'}
                lastFour={primaryCard.lastFour}
                expiry={primaryCard.expiry}
                network={primaryCard.network}
                compact
                showHint={false}
              />

              <div className="nv-card-details">
                <div>
                  <span className="nv-card-detail__label">Category</span>
                  <span className="nv-card-detail__value">{primaryCard.tier}</span>
                </div>
                <div>
                  <span className="nv-card-detail__label">Credit Limit</span>
                  <span className="nv-card-detail__value tabular-nums">
                    {formatCurrency(primaryCard.creditLimit)}
                  </span>
                </div>
                <div>
                  <span className="nv-card-detail__label">Available Credit</span>
                  <span className="nv-card-detail__value tabular-nums">
                    {formatCurrency(primaryCard.availableCredit ?? primaryCard.creditLimit)}
                  </span>
                </div>
              </div>

              <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                <Button
                  to={ROUTES.CARDS}
                  variant="outline"
                  style={{ flex: '1 1 180px' }}
                  rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                >
                  View My Cards {cards.length > 1 ? `(${cards.length})` : ''}
                </Button>
                {!primaryCard.pinConfigured && (
                  <Button
                    to={`/cards/${primaryCard.id}/setup-pin`}
                    variant="primary"
                    style={{ flex: '1 1 160px' }}
                  >
                    Set up PIN
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<CreditCard size={24} />}
              title="No approved cards yet"
              description="Submit an application to receive a demo card estimate or view backend-approved cards once connected."
              action={
                <Button to={ROUTES.APPLY} variant="primary" size="sm">
                  Start application
                </Button>
              }
            />
          )}
        </Card>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <div className="nv-panel-header" style={{ marginBottom: '1rem' }}>
          <h2 className="nv-panel-title">Quick Actions</h2>
        </div>

        <div className="nv-actions-grid">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.title} to={action.to} className="nv-quick-action">
                <Card padding="md" interactive className="nv-quick-action">
                  <span className="nv-icon-box" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3 className="nv-quick-action__title">{action.title}</h3>
                  <p className="nv-quick-action__desc">{action.description}</p>
                  <span className="nv-quick-action__link">
                    <span>{action.cta}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Application Progress + Recent Activity */}
      <section className="nv-dash-grid">
        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Application Progress</h2>
              <p className="nv-panel-subtitle">Your submitted applications and statuses</p>
            </div>
          </div>

          {applications.length > 0 ? (
            <ul className="nv-app-list">
              {applications.map((app) => (
                <li key={app.id} className="nv-app-row">
                  <div className="nv-app-row__meta">
                    <div className="nv-app-row__title">
                      <span>{app.product}</span>
                      <span className="nv-app-row__id">{app.id}</span>
                    </div>
                    <p className="nv-app-row__note">{app.summary}</p>
                  </div>

                  <div className="nv-app-row__right">
                    <Badge tone={APPLICATION_STATUS_TONES[app.status] || 'neutral'}>
                      {APPLICATION_STATUS_LABELS[app.status] || app.status}
                    </Badge>
                    <span className="nv-app-row__date">{app.submittedAt}</span>
                    <Link
                      to={`/applications/${app.id}`}
                      className="nv-quick-action__link"
                      aria-label={`Track application ${app.id}`}
                    >
                      <span>Track</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<FileText size={22} />}
              title="No applications submitted yet"
              description="Apply for a NIVORA card to track progress, eligibility estimates, and document requests here."
              action={
                <Button to={ROUTES.APPLY} variant="primary" size="sm">
                  Apply for a card
                </Button>
              }
            />
          )}
        </Card>

        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Recent Activity</h2>
              <p className="nv-panel-subtitle">Latest updates from your applications</p>
            </div>
            <Activity size={18} style={{ color: 'var(--color-text-tertiary)' }} aria-hidden="true" />
          </div>

          {recentActivity.length > 0 ? (
            <ul className="nv-activity-list">
              {recentActivity.map((event) => (
                <li key={event.id} className="nv-activity-item">
                  <span
                    className={`nv-activity-dot nv-activity-dot--${event.tone}`}
                    aria-hidden="true"
                  />
                  <div className="nv-activity-item__body">
                    <p className="nv-activity-item__title">{event.title}</p>
                    <p className="nv-activity-item__desc">{event.description}</p>
                  </div>
                  <span className="nv-activity-item__time">{event.timestamp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Activity size={22} />}
              title="No recent activity yet"
              description="Updates about your submitted applications, card approvals, and reviews will appear here."
            />
          )}
        </Card>
      </section>
    </div>
  )
}

export default DashboardPage

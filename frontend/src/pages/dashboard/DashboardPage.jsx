import { useCallback, useEffect, useState } from 'react'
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
import { CreditCardVisual } from '../../components/cards'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingSpinner,
} from '../../components/common'
import CreditScoreGauge from '../../components/dashboard/CreditScoreGauge'
import { useAuth } from '../../hooks/useAuth'
import { getDashboardSummary } from '../../services/dashboardService'
import { ROUTES } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'
import './DashboardPage.css'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const QUICK_ACTIONS = [
  {
    title: 'Apply for a credit card',
    description: 'Start a guided multi-step application matched to your financial profile.',
    to: ROUTES.APPLY,
    cta: 'Start application',
    icon: FilePlus2,
  },
  {
    title: 'View applications',
    description: 'Check live status timelines and next steps for your recent submissions.',
    to: '/applications/NV-2026-1042',
    cta: 'Track status',
    icon: FileText,
  },
  {
    title: 'View credit cards',
    description: 'Review your approved limits, masked card details, and PIN setup status.',
    to: ROUTES.CARDS,
    cta: 'Open wallet',
    icon: CreditCard,
  },
  {
    title: 'Manage profile',
    description: 'Keep your contact, residential address, and employment details current.',
    to: ROUTES.PROFILE,
    cta: 'Edit profile',
    icon: User,
  },
]

/**
 * Authenticated customer dashboard (route: /dashboard).
 */
function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getDashboardSummary(user)
      setSummary(data)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard summary.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    getDashboardSummary(user)
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load dashboard summary.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  if (loading) {
    return <LoadingSpinner centered size="lg" label="Loading your banking overview..." />
  }

  if (error) {
    return <ErrorState description={error} onRetry={loadDashboard} />
  }

  const firstName = user?.fullName?.split(/\s+/)[0] || 'there'
  const stats = summary?.applicationStats ?? { total: 0, approved: 0, pending: 0, rejected: 0 }
  const primaryCard = summary?.approvedCards?.[0] ?? null
  const applications = summary?.applications ?? []
  const recentActivity = summary?.recentActivity ?? []

  const statItems = [
    {
      label: 'Total Applications',
      value: stats.total,
      hint: 'All submitted inquiries',
      icon: FileText,
      tone: 'accent',
    },
    {
      label: 'Approved',
      value: stats.approved,
      hint: 'Ready for use',
      icon: CheckCircle2,
      tone: 'success',
    },
    {
      label: 'Pending / Review',
      value: stats.pending,
      hint: 'Includes document review',
      icon: Clock3,
      tone: 'warning',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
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
            {user?.isDemoAccount
              ? 'Here is a synthetic preview of your credit profile, application progress, and active NIVORA card.'
              : 'Your NIVORA workspace is ready. Submit your first credit card application to receive a backend eligibility assessment.'}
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
              <p className="nv-panel-subtitle">{summary.creditScore.lastUpdated}</p>
            </div>
            <Badge tone="neutral">Demo Scale 0–500</Badge>
          </div>

          <CreditScoreGauge
            value={summary.creditScore.value}
            max={summary.creditScore.max}
            category={summary.creditScore.category}
          />

          <p className="nv-score-copy">{summary.creditScore.explanation}</p>
        </Card>

        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Approved Credit Card</h2>
              <p className="nv-panel-subtitle">Masked preview for account safety</p>
            </div>
            {primaryCard && <Badge tone="success" dot>{primaryCard.status}</Badge>}
          </div>

          {primaryCard ? (
            <div className="nv-card-showcase">
              <CreditCardVisual
                variant={primaryCard.variant}
                tierLabel={primaryCard.tier}
                holderName={user?.fullName || 'CARDHOLDER'}
                lastFour={primaryCard.lastFour}
                expiry={primaryCard.expiry}
                network={primaryCard.network}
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
                  <span className="nv-card-detail__label">Card Status</span>
                  <span className="nv-card-detail__value">{primaryCard.status}</span>
                </div>
              </div>

              <Button
                to={ROUTES.CARDS}
                variant="outline"
                fullWidth
                rightIcon={<ArrowRight size={15} aria-hidden="true" />}
              >
                View card details &amp; PIN settings
              </Button>
            </div>
          ) : (
            <EmptyState
              icon={<CreditCard size={24} />}
              title="No approved cards yet"
              description="Once an application is approved by the backend service, your card visual and credit limit will appear here safely."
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
          {QUICK_ACTIONS.map((action) => {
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
              <p className="nv-panel-subtitle">Recent submissions and review stages</p>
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
                    <p className="nv-app-row__note">{app.note}</p>
                  </div>

                  <div className="nv-app-row__right">
                    <Badge tone={app.tone}>{app.status}</Badge>
                    <span className="nv-app-row__date">{app.submittedAt}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<FileText size={22} />}
              title="No applications submitted"
              description="Track submitted applications and supplemental document requests from this panel."
            />
          )}
        </Card>

        <Card padding="lg" className="nv-panel-card">
          <div className="nv-panel-header">
            <div>
              <h2 className="nv-panel-title">Recent Activity</h2>
              <p className="nv-panel-subtitle">Account and application updates</p>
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
              description="Updates about your credit card applications, approvals, and security events will appear here."
            />
          )}
        </Card>
      </section>
    </div>
  )
}

export default DashboardPage

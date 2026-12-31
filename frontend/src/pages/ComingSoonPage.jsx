import { ArrowLeft, Compass } from 'lucide-react'
import { Badge, Button, Card } from '../components/common'
import { ROUTES } from '../utils/constants'
import './StatusPage.css'

/**
 * Clean branded placeholder for upcoming incremental milestones.
 */
function ComingSoonPage({ title, description, milestoneLabel = 'Scheduled milestone' }) {
  return (
    <div className="nv-status-page">
      <Card padding="lg" className="nv-status-page__card">
        <span className="nv-icon-box" aria-hidden="true">
          <Compass size={22} />
        </span>
        <Badge tone="accent">{milestoneLabel}</Badge>
        <h1 className="nv-status-page__title">{title}</h1>
        <p className="nv-status-page__description">{description}</p>
        <div className="nv-status-page__actions">
          <Button
            to={ROUTES.HOME}
            variant="secondary"
            leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          >
            Back to home
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default ComingSoonPage

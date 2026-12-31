import { ArrowLeft } from 'lucide-react'
import { Button, Card } from '../components/common'
import { ROUTES } from '../utils/constants'
import './StatusPage.css'

/**
 * 404 fallback page for unmatched routes.
 */
function NotFoundPage() {
  return (
    <div className="nv-status-page">
      <Card padding="lg" className="nv-status-page__card">
        <span className="nv-status-page__code">Error 404</span>
        <h1 className="nv-status-page__title">Page not found</h1>
        <p className="nv-status-page__description">
          The page you are looking for does not exist or may have moved. Return to the
          NIVORA home page to continue.
        </p>
        <div className="nv-status-page__actions">
          <Button
            to={ROUTES.HOME}
            variant="primary"
            leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          >
            Return home
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default NotFoundPage

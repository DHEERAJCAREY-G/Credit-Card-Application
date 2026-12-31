import { AlertTriangle } from 'lucide-react'
import Button from './Button'
import './StateMessage.css'

/**
 * Reusable error state with optional retry action.
 */
function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this information right now. Please try again in a moment.',
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <div className="nv-state nv-state--error" role="alert">
      <div className="nv-state__icon" aria-hidden="true">
        <AlertTriangle size={24} />
      </div>
      <h3 className="nv-state__title">{title}</h3>
      <p className="nv-state__description">{description}</p>
      {onRetry && (
        <div className="nv-state__action">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  )
}

export default ErrorState

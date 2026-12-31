import { Inbox } from 'lucide-react'
import './StateMessage.css'

/**
 * Reusable empty state for lists, dashboards, or tables with no data yet.
 */
function EmptyState({ icon, title = 'Nothing here yet', description, action }) {
  return (
    <div className="nv-state">
      <div className="nv-state__icon" aria-hidden="true">
        {icon || <Inbox size={24} />}
      </div>
      <h3 className="nv-state__title">{title}</h3>
      {description && <p className="nv-state__description">{description}</p>}
      {action && <div className="nv-state__action">{action}</div>}
    </div>
  )
}

export default EmptyState

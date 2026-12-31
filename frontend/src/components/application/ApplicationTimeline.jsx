import { AlertTriangle, Check, Clock3, Circle, XCircle } from 'lucide-react'
import './ApplicationTimeline.css'

const NODE_ICONS = {
  completed: Check,
  active: Clock3,
  warning: AlertTriangle,
  danger: XCircle,
  upcoming: Circle,
}

/**
 * Vertical application progress timeline supporting all NIVORA statuses.
 */
function ApplicationTimeline({ events = [] }) {
  return (
    <ol className="nv-timeline">
      {events.map((event, index) => {
        const Icon = NODE_ICONS[event.state] || Circle
        const iconSize = event.state === 'upcoming' ? 10 : 15
        return (
          <li
            key={`${event.label}-${index}`}
            className={`nv-timeline__item nv-timeline__item--${event.state || 'upcoming'}`}
          >
            <div className="nv-timeline__rail" aria-hidden="true">
              <span className="nv-timeline__node">
                <Icon size={iconSize} />
              </span>
            </div>
            <div className="nv-timeline__body">
              <div className="nv-timeline__header">
                <h3 className="nv-timeline__title">{event.label}</h3>
                <span className="nv-timeline__date">{event.date}</span>
              </div>
              {event.detail && <p className="nv-timeline__detail">{event.detail}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default ApplicationTimeline

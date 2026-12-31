import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import './FormAlert.css'

const ALERT_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

/**
 * Inline status alert for authentication, profile, and dashboard messaging.
 */
function FormAlert({ tone = 'info', title, children, className = '' }) {
  const Icon = ALERT_ICONS[tone] || Info
  const role = tone === 'error' ? 'alert' : 'status'

  return (
    <div className={`nv-alert nv-alert--${tone} ${className}`} role={role}>
      <Icon size={17} className="nv-alert__icon" aria-hidden="true" />
      <div className="nv-alert__content">
        {title && <span className="nv-alert__title">{title}</span>}
        <div>{children}</div>
      </div>
    </div>
  )
}

export default FormAlert

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import './Toast.css'

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

/**
 * Renders active toast notifications anchored to the bottom-right viewport corner.
 */
function ToastContainer({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null

  return (
    <div className="nv-toast-stack" aria-live="polite" aria-relevant="additions text">
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.tone] || Info
        return (
          <div
            key={toast.id}
            className={`nv-toast nv-toast--${toast.tone || 'info'}`}
            role={toast.tone === 'error' ? 'alert' : 'status'}
          >
            <Icon size={18} className="nv-toast__icon" aria-hidden="true" />
            <div className="nv-toast__body">
              {toast.title && <div className="nv-toast__title">{toast.title}</div>}
              {toast.message && <div className="nv-toast__message">{toast.message}</div>}
            </div>
            <button
              type="button"
              className="nv-toast__close"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(toast.id)}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer

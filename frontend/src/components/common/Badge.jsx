import './Badge.css'

/**
 * Compact semantic status or metadata badge.
 */
function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  const classes = ['nv-badge', `nv-badge--${tone}`, className].filter(Boolean).join(' ')

  return (
    <span className={classes}>
      {dot && <span className="nv-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

export default Badge

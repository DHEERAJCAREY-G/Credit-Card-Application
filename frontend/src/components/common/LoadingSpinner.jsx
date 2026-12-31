import './LoadingSpinner.css'

/**
 * Accessible loading indicator for async views and sections.
 */
function LoadingSpinner({ label = 'Loading...', size = 'md', centered = false }) {
  const classes = [
    'nv-loader',
    `nv-loader--${size}`,
    centered ? 'nv-loader--centered' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="status" aria-live="polite">
      <span className="nv-loader__ring" aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  )
}

export default LoadingSpinner

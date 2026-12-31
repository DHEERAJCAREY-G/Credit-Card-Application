import { Link } from 'react-router-dom'
import './Button.css'

/**
 * Reusable button component that can render as a native <button>,
 * React Router <Link>, or external <a> while keeping consistent styling.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  to,
  href,
  type = 'button',
  className = '',
  leftIcon,
  rightIcon,
  ...rest
}) {
  const classes = [
    'nv-btn',
    `nv-btn--${variant}`,
    `nv-btn--${size}`,
    fullWidth ? 'nv-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {loading ? <span className="nv-btn__spinner" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </>
  )

  const isInactive = disabled || loading

  const handleLinkClick = (event) => {
    if (isInactive) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    if (rest.onClick) rest.onClick(event)
  }

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        aria-disabled={isInactive || undefined}
        tabIndex={isInactive ? -1 : rest.tabIndex}
        {...rest}
        onClick={handleLinkClick}
      >
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        aria-disabled={isInactive || undefined}
        tabIndex={isInactive ? -1 : rest.tabIndex}
        {...rest}
        onClick={handleLinkClick}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  )
}

export default Button

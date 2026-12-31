import './Card.css'

/**
 * Reusable surface container card with optional interactive hover and highlight state.
 */
function Card({
  children,
  as = 'div',
  padding = 'md',
  interactive = false,
  highlighted = false,
  className = '',
  ...rest
}) {
  const Component = as
  const classes = [
    'nv-card',
    `nv-card--padding-${padding}`,
    interactive ? 'nv-card--interactive' : '',
    highlighted ? 'nv-card--highlighted' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  )
}

export default Card

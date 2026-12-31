import { Link } from 'react-router-dom'
import { BRAND, ROUTES } from '../../utils/constants'
import './BrandLogo.css'

/**
 * NIVORA geometric monogram and wordmark.
 */
function BrandLogo({ size = 'md', showTagline = false, to = ROUTES.HOME }) {
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18

  return (
    <Link
      to={to}
      className={`nv-logo nv-logo--${size}`}
      aria-label={`${BRAND.name} — ${BRAND.tagline}`}
    >
      <span className="nv-logo__mark" aria-hidden="true">
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5 19V5H8.4L15.6 14.3V5H19V19H15.6L8.4 9.7V19H5Z"
            fill="url(#nivora-mark-grad)"
          />
          <defs>
            <linearGradient
              id="nivora-mark-grad"
              x1="5"
              y1="5"
              x2="19"
              y2="19"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#93C5FD" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="nv-logo__text-group">
        <span className="nv-logo__wordmark">{BRAND.name}</span>
        {showTagline && <span className="nv-logo__tagline">{BRAND.tagline}</span>}
      </span>
    </Link>
  )
}

export default BrandLogo

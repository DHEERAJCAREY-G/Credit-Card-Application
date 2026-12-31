import { Link } from 'react-router-dom'
import { BRAND, ROUTES } from '../../utils/constants'
import { BrandLogo } from '../common'
import './Footer.css'

const FOOTER_COLUMNS = [
  {
    title: 'Cards',
    links: [
      { label: 'NIVORA Platinum', href: '/#cards' },
      { label: 'NIVORA Gold', href: '/#cards' },
      { label: 'NIVORA Visa', href: '/#cards' },
      { label: 'Document Review', href: '/#cards' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Apply Now', to: ROUTES.APPLY },
      { label: 'Customer Dashboard', to: ROUTES.DASHBOARD },
      { label: 'Manage Cards', to: ROUTES.CARDS },
      { label: 'My Profile', to: ROUTES.PROFILE },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', to: ROUTES.LOGIN },
      { label: 'Create Account', to: ROUTES.SIGNUP },
      { label: 'Reset Password', to: ROUTES.FORGOT_PASSWORD },
      { label: 'Security Standards', href: '/#security' },
    ],
  },
]

/**
 * Shared public site footer with brand summary, route navigation, and demo disclaimer.
 */
function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="nv-footer">
      <div className="nv-container">
        <div className="nv-footer__grid">
          <div>
            <BrandLogo showTagline />
            <p className="nv-footer__brand-copy">{BRAND.description}</p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="nv-footer__heading">{column.title}</h3>
              <ul className="nv-footer__list">
                {column.links.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link to={item.to} className="nv-footer__link">
                        {item.label}
                      </Link>
                    ) : (
                      <a href={item.href} className="nv-footer__link">
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="nv-footer__bottom">
          <span>
            © {year} {BRAND.name}. All rights reserved.
          </span>
          <p className="nv-footer__disclaimer">
            Demo environment: card imagery, sample digits, and preview limits use synthetic data.
            Final credit eligibility and card limits are determined solely by the backend service.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

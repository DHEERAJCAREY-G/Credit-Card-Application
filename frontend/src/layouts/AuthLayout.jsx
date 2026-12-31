import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { CreditCardVisual } from '../components/cards'
import { Badge, BrandLogo } from '../components/common'
import { BRAND, ROUTES } from '../utils/constants'
import './AuthLayout.css'

/**
 * Split-screen layout for authentication pages (login, signup, forgot & reset password).
 */
function AuthLayout() {
  const year = new Date().getFullYear()

  return (
    <div className="nv-auth-layout">
      <a href="#auth-main" className="skip-link">
        Skip to form
      </a>

      <aside className="nv-auth-brand" aria-label="About NIVORA">
        <BrandLogo showTagline />

        <div className="nv-auth-brand__body">
          <div>
            <Badge tone="accent" dot>
              Secure Banking Portal
            </Badge>
            <h2 className="nv-auth-brand__title">
              Transparent credit decisions built around you.
            </h2>
            <p className="nv-auth-brand__subtitle">
              Manage your applications, review credit score tiers, and protect your
              cards inside one modern banking workspace.
            </p>
          </div>

          <div className="nv-auth-brand__card-wrap">
            <CreditCardVisual
              variant="platinum"
              tierLabel="Platinum"
              lastFour="4829"
              limitLabel="$40,000"
              network="VISA SIGNATURE"
              expiry="09/29"
              compact
            />
          </div>

          <ul className="nv-auth-brand__points">
            <li className="nv-auth-brand__point">
              <Lock size={16} className="nv-auth-brand__point-icon" aria-hidden="true" />
              <span>Passwords and PINs are never stored in browser storage</span>
            </li>
            <li className="nv-auth-brand__point">
              <EyeOff size={16} className="nv-auth-brand__point-icon" aria-hidden="true" />
              <span>Card numbers stay safely masked across every screen</span>
            </li>
            <li className="nv-auth-brand__point">
              <ShieldCheck size={16} className="nv-auth-brand__point-icon" aria-hidden="true" />
              <span>Fair document review path for Score 50 applicants</span>
            </li>
          </ul>
        </div>

        <p className="nv-auth-brand__footer">
          © {year} {BRAND.name}. Synthetic demo environment until backend APIs connect.
        </p>
      </aside>

      <div className="nv-auth-panel">
        <header className="nv-auth-panel__top">
          <div className="nv-auth-panel__mobile-logo">
            <BrandLogo size="sm" />
          </div>
          <Link to={ROUTES.HOME} className="nv-auth-panel__back">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </header>

        <main id="auth-main" className="nv-auth-panel__center">
          <div className="nv-auth-panel__container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AuthLayout

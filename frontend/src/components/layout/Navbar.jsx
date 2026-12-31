import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useScrolled } from '../../hooks/useScrolled'
import { useToast } from '../../hooks/useToast'
import { ROUTES } from '../../utils/constants'
import { BrandLogo, Button } from '../common'
import './Navbar.css'

const NAV_LINKS = [
  { label: 'Benefits', href: '/#benefits' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Cards', href: '/#cards' },
  { label: 'Security', href: '/#security' },
]

/**
 * Primary public navigation bar with sticky scroll state and accessible mobile drawer.
 */
function Navbar() {
  const isScrolled = useScrolled(16)
  const { isAuthenticated, logout } = useAuth()
  const { showToast } = useToast()
  const location = useLocation()
  const routeKey = `${location.key}:${location.pathname}${location.hash}`
  const [openRouteKey, setOpenRouteKey] = useState(null)
  const mobileOpen = openRouteKey === routeKey

  const closeMobile = () => setOpenRouteKey(null)
  const toggleMobile = () =>
    setOpenRouteKey((prev) => (prev === routeKey ? null : routeKey))

  const handleLogout = async () => {
    closeMobile()
    await logout()
    showToast({
      tone: 'info',
      title: 'Signed out',
      message: 'You have been signed out safely.',
    })
  }

  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenRouteKey(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  return (
    <>
      <header className={`nv-navbar ${isScrolled || mobileOpen ? 'nv-navbar--scrolled' : ''}`}>
        <div className="nv-container nv-navbar__inner">
          <BrandLogo />

          <nav aria-label="Primary navigation">
            <ul className="nv-navbar__links">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="nv-navbar__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nv-navbar__actions">
            {isAuthenticated ? (
              <>
                <Button to={ROUTES.DASHBOARD} variant="ghost" size="sm">
                  Dashboard
                </Button>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button to={ROUTES.LOGIN} variant="ghost" size="sm">
                  Sign in
                </Button>
                <Button
                  to={ROUTES.APPLY}
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                >
                  Apply now
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            className="nv-navbar__menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-panel"
            onClick={toggleMobile}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div id="mobile-navigation-panel" className="nv-navbar__mobile-panel">
          <nav aria-label="Mobile navigation">
            <ul className="nv-navbar__mobile-links">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="nv-navbar__link" onClick={closeMobile}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="nv-navbar__mobile-actions">
            {isAuthenticated ? (
              <>
                <Button to={ROUTES.DASHBOARD} variant="primary" fullWidth onClick={closeMobile}>
                  Go to dashboard
                </Button>
                <Button variant="secondary" fullWidth onClick={handleLogout}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button to={ROUTES.LOGIN} variant="secondary" fullWidth onClick={closeMobile}>
                  Sign in
                </Button>
                <Button
                  to={ROUTES.APPLY}
                  variant="primary"
                  fullWidth
                  rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                  onClick={closeMobile}
                >
                  Apply for a credit card
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar

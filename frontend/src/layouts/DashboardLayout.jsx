import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CreditCard,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import { Badge, BrandLogo, Button } from '../components/common'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { APP_CONFIG } from '../services/config'
import { ROUTES } from '../utils/constants'
import './DashboardLayout.css'

const PRIMARY_NAV = [
  { label: 'Overview', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Apply for Card', to: ROUTES.APPLY, icon: FilePlus2 },
  { label: 'My Cards', to: ROUTES.CARDS, icon: CreditCard },
  { label: 'Profile', to: ROUTES.PROFILE, icon: User },
]

const PAGE_TITLES = {
  [ROUTES.DASHBOARD]: 'Customer Dashboard',
  [ROUTES.PROFILE]: 'Customer Profile',
  [ROUTES.APPLY]: 'Credit Card Application',
  [ROUTES.CARDS]: 'My Credit Cards',
}

function getPageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  if (pathname.startsWith('/apply/success/')) return 'Application Submitted'
  if (pathname.startsWith('/applications/')) return 'Application Tracking'
  if (pathname.endsWith('/setup-pin')) return 'First-Time PIN Setup'
  return 'NIVORA Banking'
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'NV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Authenticated customer workspace layout with responsive sidebar and top header.
 */
function DashboardLayout() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const routeKey = `${location.key}:${location.pathname}`
  const [openRouteKey, setOpenRouteKey] = useState(null)
  const sidebarOpen = openRouteKey === routeKey

  const closeSidebar = () => setOpenRouteKey(null)
  const toggleSidebar = () =>
    setOpenRouteKey((prev) => (prev === routeKey ? null : routeKey))

  useEffect(() => {
    if (!sidebarOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenRouteKey(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  const handleLogout = async () => {
    await logout()
    showToast({
      tone: 'info',
      title: 'Signed out',
      message: 'Your session has been closed safely.',
    })
    navigate(ROUTES.HOME, { replace: true })
  }

  const pageTitle = getPageTitle(location.pathname)

  return (
    <div className="nv-dash-shell">
      <a href="#dashboard-main" className="skip-link">
        Skip to main content
      </a>

      {sidebarOpen && (
        <button
          type="button"
          className="nv-dash-backdrop"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={`nv-sidebar ${sidebarOpen ? 'nv-sidebar--open' : ''}`}
        aria-label="Customer workspace navigation"
      >
        <div className="nv-sidebar__logo">
          <BrandLogo to={ROUTES.DASHBOARD} />
        </div>

        <p className="nv-sidebar__section-label">Workspace</p>
        <ul className="nv-sidebar__nav">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `nv-sidebar__link ${isActive ? 'nv-sidebar__link--active' : ''}`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>

        <p className="nv-sidebar__section-label">Navigation</p>
        <ul className="nv-sidebar__nav">
          <li>
            <NavLink to={ROUTES.HOME} onClick={closeSidebar} className="nv-sidebar__link">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Public Website</span>
            </NavLink>
          </li>
        </ul>

        <div className="nv-sidebar__footer">
          <div className="nv-sidebar__user">
            <span className="nv-avatar" aria-hidden="true">
              {getInitials(user?.fullName)}
            </span>
            <div className="nv-sidebar__user-meta">
              <span className="nv-sidebar__user-name">{user?.fullName || 'Customer'}</span>
              <span className="nv-sidebar__user-email">{user?.email}</span>
            </div>
          </div>

          <button type="button" className="nv-sidebar__logout" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="nv-dash-main-wrap">
        <header className="nv-dash-topbar">
          <div className="nv-dash-topbar__left">
            <button
              type="button"
              className="nv-dash-topbar__menu-btn"
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={sidebarOpen}
              aria-controls="dashboard-sidebar"
              onClick={toggleSidebar}
            >
              {sidebarOpen ? (
                <X size={19} aria-hidden="true" />
              ) : (
                <Menu size={19} aria-hidden="true" />
              )}
            </button>
            <span className="nv-dash-topbar__title">{pageTitle}</span>
          </div>

          <div className="nv-dash-topbar__right">
            {APP_CONFIG.useMockData && (
              <span className="nv-dash-topbar__badge">
                <Badge tone="warning" dot>
                  Synthetic Demo Mode
                </Badge>
              </span>
            )}
            <Button to={ROUTES.APPLY} variant="primary" size="sm">
              Apply for card
            </Button>
          </div>
        </header>

        <main id="dashboard-main" className="nv-dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout

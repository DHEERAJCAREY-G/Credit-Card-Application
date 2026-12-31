import { Outlet } from 'react-router-dom'
import { Footer, Navbar } from '../components/layout'
import './PublicLayout.css'

/**
 * Shared public layout wrapping the landing page and informational routes.
 */
function PublicLayout() {
  return (
    <div className="nv-public-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="nv-public-layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default PublicLayout

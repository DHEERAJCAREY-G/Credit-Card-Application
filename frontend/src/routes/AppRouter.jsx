import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import SupportChatbot from '../components/chatbot/SupportChatbot'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import PublicLayout from '../layouts/PublicLayout'
import LandingPage from '../pages/LandingPage'
import NotFoundPage from '../pages/NotFoundPage'
import ApplicationStatusPage from '../pages/applications/ApplicationStatusPage'
import ApplicationSuccessPage from '../pages/apply/ApplicationSuccessPage'
import ApplyPage from '../pages/apply/ApplyPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import LoginPage from '../pages/auth/LoginPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'
import SignupPage from '../pages/auth/SignupPage'
import CardsPage from '../pages/cards/CardsPage'
import PinSetupPage from '../pages/cards/PinSetupPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import ProfilePage from '../pages/profile/ProfilePage'
import { ROUTES } from '../utils/constants'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'

/**
 * Central route configuration for NIVORA.
 * - Public marketing routes live under PublicLayout.
 * - Login & signup redirect authenticated users to /dashboard.
 * - Dashboard, profile, apply, tracking, cards, and PIN setup require authentication.
 */
function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return null
}

function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToHash />
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.HOME} element={<LandingPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Authentication routes (split-screen AuthLayout) */}
        <Route element={<AuthLayout />}>
          <Route element={<PublicOnlyRoute />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          </Route>
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>

        {/* Protected customer workspace */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.APPLY} element={<ApplyPage />} />
            <Route path={ROUTES.APPLY_SUCCESS} element={<ApplicationSuccessPage />} />
            <Route path={ROUTES.APPLICATION_STATUS} element={<ApplicationStatusPage />} />
            <Route path={ROUTES.CARDS} element={<CardsPage />} />
            <Route path={ROUTES.CARD_PIN_SETUP} element={<PinSetupPage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>
      </Routes>
      <SupportChatbot />
    </BrowserRouter>
  )
}

export default AppRouter

import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import PublicLayout from '../layouts/PublicLayout'
import ComingSoonPage from '../pages/ComingSoonPage'
import LandingPage from '../pages/LandingPage'
import NotFoundPage from '../pages/NotFoundPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import LoginPage from '../pages/auth/LoginPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'
import SignupPage from '../pages/auth/SignupPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import ProfilePage from '../pages/profile/ProfilePage'
import { ROUTES } from '../utils/constants'
import ProtectedRoute from './ProtectedRoute'
import PublicOnlyRoute from './PublicOnlyRoute'

/**
 * Central route configuration for NIVORA.
 * - Public marketing routes live under PublicLayout.
 * - Login & signup redirect authenticated users to /dashboard.
 * - Dashboard & profile require authentication via ProtectedRoute.
 * - Upcoming milestone routes remain wired to branded placeholders.
 */
function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.HOME} element={<LandingPage />} />

          {/* Future Milestone 3+ placeholders */}
          <Route
            path={ROUTES.APPLY}
            element={
              <ComingSoonPage
                title="Credit Card Application"
                milestoneLabel="Upcoming Milestone · Application"
                description="Multi-step application covering personal, contact, employment, income, existing cards, and document details."
              />
            }
          />
          <Route
            path={ROUTES.APPLICATION_STATUS}
            element={
              <ComingSoonPage
                title="Application Status"
                milestoneLabel="Upcoming Milestone · Status"
                description="Detailed application timeline, credit score result, next steps, and Score 50 document review instructions."
              />
            }
          />
          <Route
            path={ROUTES.CARDS}
            element={
              <ComingSoonPage
                title="My Credit Cards"
                milestoneLabel="Upcoming Milestone · Cards"
                description="Approved card gallery with safe masked details, credit limits, and first-time PIN setup entry."
              />
            }
          />
          <Route
            path={ROUTES.CARD_PIN_SETUP}
            element={
              <ComingSoonPage
                title="First-Time PIN Setup"
                milestoneLabel="Upcoming Milestone · Security"
                description="Hardened first-time PIN configuration interface that never exposes or logs PIN values."
              />
            }
          />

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
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter

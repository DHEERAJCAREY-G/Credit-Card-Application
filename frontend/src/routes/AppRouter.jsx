import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import ComingSoonPage from '../pages/ComingSoonPage'
import LandingPage from '../pages/LandingPage'
import NotFoundPage from '../pages/NotFoundPage'
import { ROUTES } from '../utils/constants'

/**
 * Central route configuration for NIVORA.
 * Upcoming milestone routes are wired cleanly to branded placeholders so
 * navigation links remain functional while modules are delivered incrementally.
 */
function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.HOME} element={<LandingPage />} />

          {/* Milestone 2 — Authentication */}
          <Route
            path={ROUTES.LOGIN}
            element={
              <ComingSoonPage
                title="Sign In"
                milestoneLabel="Milestone 2 · Auth"
                description="Customer sign-in with validation, password visibility toggle, and secure error handling will be built in Milestone 2."
              />
            }
          />
          <Route
            path={ROUTES.SIGNUP}
            element={
              <ComingSoonPage
                title="Create Account"
                milestoneLabel="Milestone 2 · Auth"
                description="Customer registration and account onboarding will be implemented in Milestone 2."
              />
            }
          />
          <Route
            path={ROUTES.FORGOT_PASSWORD}
            element={
              <ComingSoonPage
                title="Forgot Password"
                milestoneLabel="Milestone 2 · Auth"
                description="Password recovery request flow will be implemented in Milestone 2."
              />
            }
          />
          <Route
            path={ROUTES.RESET_PASSWORD}
            element={
              <ComingSoonPage
                title="Reset Password"
                milestoneLabel="Milestone 2 · Auth"
                description="Secure password reset flow will be implemented in Milestone 2."
              />
            }
          />

          {/* Milestone 3 — Customer Dashboard */}
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <ComingSoonPage
                title="Customer Dashboard"
                milestoneLabel="Milestone 3 · Dashboard"
                description="Personalized overview with credit score display, application summary, approved cards, and recent activity."
              />
            }
          />

          {/* Milestone 4 — Multi-Step Application */}
          <Route
            path={ROUTES.APPLY}
            element={
              <ComingSoonPage
                title="Credit Card Application"
                milestoneLabel="Milestone 4 · Application"
                description="Multi-step application covering personal, contact, employment, income, existing cards, and document details."
              />
            }
          />

          {/* Milestone 5 — Application Status */}
          <Route
            path={ROUTES.APPLICATION_STATUS}
            element={
              <ComingSoonPage
                title="Application Status"
                milestoneLabel="Milestone 5 · Status"
                description="Detailed application timeline, credit score result, next steps, and Score 50 document review instructions."
              />
            }
          />

          {/* Milestone 6 — Cards & PIN Setup */}
          <Route
            path={ROUTES.CARDS}
            element={
              <ComingSoonPage
                title="My Credit Cards"
                milestoneLabel="Milestone 6 · Cards"
                description="Approved card gallery with safe masked details, credit limits, and first-time PIN setup entry."
              />
            }
          />
          <Route
            path={ROUTES.CARD_PIN_SETUP}
            element={
              <ComingSoonPage
                title="First-Time PIN Setup"
                milestoneLabel="Milestone 6 · Security"
                description="Hardened first-time PIN configuration interface that never exposes or logs PIN values."
              />
            }
          />

          {/* Milestone 7 — Profile */}
          <Route
            path={ROUTES.PROFILE}
            element={
              <ComingSoonPage
                title="Customer Profile"
                milestoneLabel="Milestone 7 · Profile"
                description="View and edit customer, contact, and employment information."
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter

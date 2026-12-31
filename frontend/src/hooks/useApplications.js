import { useContext } from 'react'
import { ApplicationContext } from '../context/applicationContextObject'

/**
 * Access centralized customer applications, cards, eligibility, and form draft state.
 */
export function useApplications() {
  const context = useContext(ApplicationContext)
  if (!context) {
    throw new Error('useApplications must be used within an ApplicationProvider.')
  }
  return context
}

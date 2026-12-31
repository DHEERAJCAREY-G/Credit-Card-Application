import { useContext } from 'react'
import { ToastContext } from '../context/toastContextObject'

/**
 * Access global toast notification helpers.
 */
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider.')
  }
  return context
}

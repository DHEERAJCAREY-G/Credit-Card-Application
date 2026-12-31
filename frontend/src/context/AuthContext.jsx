import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '../services/authService'
import { APP_CONFIG } from '../services/config'
import { AuthContext } from './authContextObject'

/**
 * Shared authentication state provider.
 * Hydrates synchronously from non-sensitive storage and verifies the Spring Boot
 * session via GET /api/auth/me when connected to the live backend.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredSession()?.user ?? null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (APP_CONFIG.useMockData) return undefined

    let active = true
    authService
      .fetchCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch(() => {
        if (active) {
          setUser(null)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    setIsLoading(true)
    try {
      const authenticatedUser = await authService.login(credentials)
      setUser(authenticatedUser)
      return authenticatedUser
    } finally {
      setIsLoading(false)
    }
  }, [])

  const signup = useCallback(async (payload) => {
    setIsLoading(true)
    try {
      const createdUser = await authService.signup(payload)
      setUser(createdUser)
      return createdUser
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      await authService.logout()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) {
        throw new Error('You must be signed in to update your profile.')
      }
      const updatedUser = await authService.updateProfile(user, updates)
      setUser(updatedUser)
      return updatedUser
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      signup,
      logout,
      updateProfile,
    }),
    [user, isLoading, login, signup, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

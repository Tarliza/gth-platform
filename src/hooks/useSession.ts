import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { backendAuthService } from '../services/backendAuthService'
import { readSupabaseConfiguration } from '../config/supabase'
import type { SignInInput } from '../types/domain'
import type { BackendSession } from '../types/backendAuth'

export function useSession() {
  const location = useLocation()
  const navigate = useNavigate()
  const backendEnabled =
    readSupabaseConfiguration().status === 'configured' &&
    !location.pathname.startsWith('/demo')
  const [session, setSession] = useState<
    ReturnType<typeof authService.readSession> | BackendSession | null
  >(() => (backendEnabled ? null : authService.readSession()))
  const [loading, setLoading] = useState(backendEnabled)

  useEffect(() => {
    let active = true
    if (!backendEnabled) {
      queueMicrotask(() => {
        if (active) {
          setSession(authService.readSession())
          setLoading(false)
        }
      })
      return () => {
        active = false
      }
    }
    void backendAuthService
      .readSession()
      .then((next) => {
        if (active) setSession(next)
      })
      .catch(() => {
        if (active) setSession(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [backendEnabled, location.pathname])

  useEffect(() => {
    const refresh = () => {
      if (!backendEnabled) {
        setSession(authService.readSession())
        return
      }
      void backendAuthService
        .readSession()
        .then(setSession)
        .catch(() => setSession(null))
    }
    window.addEventListener('gth:session-updated', refresh)
    return () => window.removeEventListener('gth:session-updated', refresh)
  }, [backendEnabled])

  const signIn = useCallback(
    async (input: SignInInput) => {
      if (backendEnabled) {
        const next = await backendAuthService.signIn(input)
        setSession(next)
        return next
      }
      const next = await authService.signIn(input)
      setSession(next)
      return next
    },
    [backendEnabled],
  )

  const signInAdministrator = useCallback(
    async (input: SignInInput) => {
      if (!backendEnabled) {
        const next = await authService.signIn(input)
        setSession(next)
        return next
      }
      const next = await backendAuthService.signInAdministrator(input)
      setSession(next)
      return next
    },
    [backendEnabled],
  )

  const signOut = useCallback(async () => {
    try {
      if (backendEnabled) await backendAuthService.signOut()
      else await authService.signOut()
    } finally {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.clear()
      }
      if (typeof localStorage !== 'undefined') {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith('gth.') || key.startsWith('sb-')) {
            localStorage.removeItem(key)
          }
        }
      }
      setSession(null)
      navigate('/login', { replace: true })
    }
  }, [backendEnabled, navigate])

  return { session, loading, signIn, signInAdministrator, signOut }
}

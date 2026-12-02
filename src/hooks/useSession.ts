import { useCallback, useSyncExternalStore } from 'react'
import { authService } from '../services/authService'
import type { SignInInput } from '../types/domain'

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSession() {
  const session = useSyncExternalStore(
    subscribe,
    () => authService.readSession(),
    () => null,
  )

  const signIn = useCallback(async (input: SignInInput) => {
    const next = await authService.signIn(input)
    emit()
    return next
  }, [])

  const signOut = useCallback(async () => {
    await authService.signOut()
    emit()
  }, [])

  return { session, signIn, signOut }
}

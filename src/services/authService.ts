import type { AuthService } from '../types/services'
import type { DevSession, SignInInput } from '../types/domain'

const storageKey = 'gth.dev.session'
let cachedRaw: string | null = null
let cachedSession: DevSession | null = null

export function canUseDevAuth(isProd = import.meta.env.PROD): boolean {
  return !isProd
}

export function updateDevDisplayName(displayName: string) {
  if (!cachedSession) return
  cachedSession = { ...cachedSession, displayName: displayName.trim() }
  cachedRaw = JSON.stringify(cachedSession)
  sessionStorage.setItem(storageKey, cachedRaw)
}

function isSession(value: unknown): value is DevSession {
  if (!value || typeof value !== 'object') {
    return false
  }
  const session = value as DevSession
  return (
    session.simulated === true &&
    (session.role === 'customer' || session.role === 'administrator') &&
    (session.accountMode === 'live' || session.accountMode === 'demo') &&
    typeof session.displayName === 'string'
  )
}

export const authService: AuthService = {
  readSession() {
    if (!canUseDevAuth()) {
      return null
    }
    const raw = sessionStorage.getItem(storageKey)
    if (raw === cachedRaw) {
      return cachedSession
    }
    cachedRaw = raw
    if (!raw) {
      cachedSession = null
      return cachedSession
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      cachedSession = isSession(parsed) ? parsed : null
    } catch {
      cachedSession = null
    }
    return cachedSession
  },
  async signIn(input: SignInInput) {
    if (!canUseDevAuth()) {
      throw new Error(
        'Development authentication is disabled in production builds.',
      )
    }
    const email = input.email.trim()
    if (!email.includes('@') || input.password.trim().length < 8) {
      throw new Error(
        'Use a simulated test email and a password of at least 8 characters.',
      )
    }
    const session: DevSession = {
      role: input.role,
      accountMode: input.accountMode,
      displayName: email,
      simulated: true,
    }
    cachedRaw = JSON.stringify(session)
    cachedSession = session
    sessionStorage.setItem(storageKey, cachedRaw)
    return session
  },
  async signOut() {
    cachedRaw = null
    cachedSession = null
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(storageKey)
    }
  },
}

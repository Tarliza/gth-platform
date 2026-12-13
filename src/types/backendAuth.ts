import type { UserRole } from './domain'

export type PasswordCredentials = { email: string; password: string }
export type AssuranceLevel = 'aal1' | 'aal2'

// The next assignment must resolve roles via trusted server-side authorization.
export type BackendSession = {
  userId: string
  email: string | null
  role: UserRole
  accountMode: 'live'
  displayName: string
  fictional: false
  roles: readonly UserRole[]
  assuranceLevel: AssuranceLevel
}

export interface BackendAuth {
  register(credentials: PasswordCredentials): Promise<void>
  verifyEmail(tokenHash: string): Promise<void>
  signIn(credentials: PasswordCredentials): Promise<BackendSession>
  signInAdministrator(credentials: PasswordCredentials): Promise<BackendSession>
  readSession(): Promise<BackendSession | null>
  signOut(): Promise<void>
  requestPasswordRecovery(email: string): Promise<void>
  completePasswordRecovery(newPassword: string): Promise<void>
  challengeMfa(factorId: string): Promise<string>
  verifyMfa(
    factorId: string,
    challengeId: string,
    code: string,
  ): Promise<BackendSession>
}

export type MfaStatus = {
  enabled: boolean
  factorId: string | null
  currentLevel: AssuranceLevel
  nextLevel: AssuranceLevel
}

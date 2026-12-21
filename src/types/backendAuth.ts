import type { UserRole } from './domain'

export type AccountStatus = 'active' | 'suspended' | 'closed'

export type PasswordCredentials = {
  email: string
  password: string
  preferredCurrency?: 'ZAR' | 'USD'
}

// The next assignment must resolve roles via trusted server-side authorization.
export type BackendSession = {
  userId: string
  email: string | null
  role: UserRole
  accountMode: 'live'
  displayName: string
  simulated: false
  roles: readonly UserRole[]
  accountStatus: AccountStatus | null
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
}

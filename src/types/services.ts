import type {
  AccountMode,
  AccountSnapshot,
  DevSession,
  MarketQuote,
  OrderDraft,
  OrderSubmission,
  ServiceHealth,
  SignInInput,
} from './domain'
import type { BackendSession, MfaStatus, PasswordCredentials } from './backendAuth'

export interface AuthService {
  readSession(): DevSession | null
  signIn(input: SignInInput): Promise<DevSession>
  signOut(): Promise<void>
}

export interface BackendAuthService {
  readSession(): Promise<BackendSession | null>
  register(credentials: PasswordCredentials & { displayName?: string }): Promise<'verification_required' | 'signed_in'>
  signIn(credentials: PasswordCredentials): Promise<BackendSession>
  signOut(): Promise<void>
  requestPasswordRecovery(email: string): Promise<void>
  completePasswordRecovery(newPassword: string): Promise<void>
  signInAdministrator(credentials: PasswordCredentials): Promise<BackendSession>
  getMfaStatus(): Promise<MfaStatus>
  enrollMfa(): Promise<{ factorId: string; uri: string; secret: string }>
  verifyMfa(factorId: string, code: string): Promise<BackendSession>
}

export interface MarketDataService {
  listQuotes(): Promise<MarketQuote[]>
  getQuote(symbol: string): Promise<MarketQuote | undefined>
}

export interface AccountService {
  getSnapshot(mode: AccountMode): Promise<AccountSnapshot>
}

export interface TradingService {
  previewOrder(draft: OrderDraft): Promise<{ accepted: false; message: string }>
  submitOrder(draft: OrderDraft): Promise<OrderSubmission>
}

export interface PlatformStatusService {
  describeIntegrations(): ServiceHealth[]
}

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

export interface AuthService {
  readSession(): DevSession | null
  signIn(input: SignInInput): Promise<DevSession>
  signOut(): Promise<void>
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

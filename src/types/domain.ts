export type AccountMode = 'live' | 'demo'
export type BalanceSource = 'demo' | 'ledger' | 'live_feed'

export type UserRole = 'customer' | 'administrator'

export type AssetCategory =
  | 'Stocks'
  | 'Cryptocurrency'
  | 'Real estate'
  | 'Forex'
  | 'Indices'
  | 'Commodities'

export type OrderType = 'market' | 'limit' | 'stop'

export interface DevSession {
  role: UserRole
  accountMode: AccountMode
  displayName: string
  simulated: boolean
  userId?: string
}

export interface SignInInput {
  email: string
  password: string
  role: UserRole
  accountMode: AccountMode
}

export interface MarketQuote {
  symbol: string
  name: string
  assetClass: AssetCategory
  priceLabel: string
  numericPrice: number
  currency: 'USD' | 'ZAR'
  changePercent: number
  volumeLabel: string
  summary: string
  series: Array<{ label: string; value: number }>
  simulated: boolean
}

export interface MarketCandle {
  /** UTC epoch milliseconds. */
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export interface AccountSnapshot {
  mode: AccountMode
  displayBalanceLabel: string
  zarBalanceLabel: string
  usdBalanceLabel: string
  currency: 'ZAR' | 'USD'
  holderName: string
  simulated: boolean
  tradingEnabled: false
  balanceSource: BalanceSource
}

export interface OrderDraft {
  symbol: string
  side: 'buy' | 'sell'
  orderType?: OrderType
  quantity: number
  limitPrice?: number
  mode: AccountMode
}

export type OrderSubmission = {
  status: 'disabled'
  reason: string
}

export interface ServiceHealth {
  name: string
  configured: boolean
  note: string
}

export interface PortfolioPosition {
  id: string
  symbol: string
  name: string
  category: AssetCategory
  quantity: number
  avgEntryLabel: string
  currentValueLabel: string
  pnlLabel: string
  pnlPercent: number
  allocationPercent: number
  mode: AccountMode
  simulated: true
}

export interface TransactionRecord {
  id: string
  date: string
  type: 'Deposit' | 'Withdrawal' | 'Buy' | 'Sell'
  assetOrMethod: string
  amountLabel: string
  status: 'Completed' | 'Pending review' | 'Simulated' | 'Disabled'
  mode: AccountMode
  simulated: true
  balanceSource: BalanceSource
}

export interface DemoHistoryTransaction {
  reference: string
  transactionType: 'Deposit' | 'Withdrawal' | 'Buy' | 'Sell'
  asset: string
  dateTime: string
  amount: number
  currency: 'USD' | 'ZAR'
  status: 'Simulated'
  mode: 'demo'
  simulated: true
  balanceSource: 'demo'
}

export interface DemoOrderHistoryRecord {
  reference: string
  asset: string
  category: AssetCategory
  side: 'Buy' | 'Sell'
  orderType: OrderType
  quantity: number
  quantityUnit: string
  executionStatus: 'Preview only — not routed' | 'Cancelled — demo'
  brokerReference: 'Not routed — demo'
  dateTime: string
  mode: 'demo'
  simulated: true
}

export interface SupportTicket {
  id: string
  subject: string
  category: string
  status: 'Open' | 'In review' | 'Resolved'
  updatedAt: string
  customerEmail?: string
  simulated: boolean
}

export interface LearningModule {
  id: string
  title: string
  level: 'Beginner' | 'Intermediate' | 'Risk'
  duration: string
  summary: string
}

export interface AdminCustomerRecord {
  id: string
  name: string
  email: string
  kycStatus: 'Verified' | 'Pending' | 'Rejected' | 'Not submitted'
  accountStatus: 'Active' | 'Suspended'
  joinedAt: string
  demoBalanceLabel: string
  liveStatusLabel: string
  simulated: true
}

export interface KycReviewItem {
  id: string
  customerName: string
  email: string
  documentType: string
  submittedAt: string
  status: 'Pending' | 'Approved' | 'Rejected'
  reviewerNote: string
  simulated: true
}

export interface BrokerIntegration {
  id: string
  name: string
  region: string
  categories: AssetCategory[]
  verificationStatus: 'Pending client selection' | 'Sandbox ready' | 'Suspended'
  environment: 'Sandbox' | 'Production (locked)'
  health: 'Unconfigured' | 'Standby'
  licensingNote: string
  lastChecked: string
  simulated: true
}

export interface PaymentGateway {
  id: string
  name: string
  currencies: string[]
  environment: 'Sandbox' | 'Production (locked)'
  status: 'Not connected' | 'Sandbox preview'
  webhookStatus: string
  lastEvent: string
  simulated: true
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  target: string
  outcome: 'Logged' | 'Blocked'
  simulated: true
}

const customerPaths = (root: string) => ({
  root,
  markets: `${root}/markets`,
  trade: `${root}/trade`,
  portfolio: `${root}/portfolio`,
  watchlist: `${root}/watchlist`,
  transfers: `${root}/transfers`,
  history: `${root}/history`,
  security: `${root}/security`,
  support: `${root}/support`,
})

export const routes = {
  home: '/',
  markets: '/markets',
  invest: '/invest',
  howItWorks: '/how-it-works',
  learn: '/learn',
  about: '/about',
  contact: '/contact',
  comingSoon: '/coming-soon',
  login: '/login',
  register: '/register',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  recover: '/recover',
  twoFactor: '/2fa',
  recoveryCodes: '/recovery-codes',
  sessionExpired: '/session-expired',
  accountSuspended: '/account-suspended',
  accessDenied: '/access-denied',
  maintenance: '/maintenance',
  unavailable: '/unavailable',
  customer: customerPaths('/app'),
  demo: customerPaths('/demo'),
  admin: {
    login: '/admin/login',
    mfa: '/admin/mfa',
    root: '/admin',
    customers: '/admin/customers',
    kyc: '/admin/kyc',
    finance: '/admin/finance',
    tradingActivity: '/admin/trading-activity',
    brokers: '/admin/brokers',
    payments: '/admin/payments',
    security: '/admin/security',
    content: '/admin/content',
    support: '/admin/support',
    system: '/admin/system',
  },
} as const

export const publicNav = [
  { label: 'Home', to: routes.home },
  { label: 'Invest', to: routes.invest },
  { label: 'Markets', to: routes.markets },
  { label: 'How It Works', to: routes.howItWorks },
  { label: 'Learn', to: routes.learn },
  { label: 'About Us', to: routes.about },
  { label: 'Contact', to: routes.contact },
] as const

export interface NavItem {
  label: string
  to: string
  description: string
}

export const customerNav: NavItem[] = [
  {
    label: 'Overview',
    to: routes.customer.root,
    description: 'Account snapshot',
  },
  {
    label: 'Markets',
    to: routes.customer.markets,
    description: 'Asset discovery',
  },
  {
    label: 'Trade',
    to: routes.customer.trade,
    description: 'Order ticket preview',
  },
  {
    label: 'Portfolio',
    to: routes.customer.portfolio,
    description: 'Positions and PnL',
  },
  {
    label: 'Watchlist',
    to: routes.customer.watchlist,
    description: 'Saved instruments',
  },
  {
    label: 'Transfers',
    to: routes.customer.transfers,
    description: 'Fictional ledger',
  },
  {
    label: 'History',
    to: routes.customer.history,
    description: 'Transactions and orders',
  },
  {
    label: 'Security',
    to: routes.customer.security,
    description: 'Verification status',
  },
  {
    label: 'Support',
    to: routes.customer.support,
    description: 'Help and learning',
  },
]

export const adminNav: NavItem[] = [
  {
    label: 'Overview',
    to: routes.admin.root,
    description: 'Operations summary',
  },
  { label: 'Customers', to: routes.admin.customers, description: 'Directory' },
  { label: 'KYC', to: routes.admin.kyc, description: 'Compliance queue' },
  { label: 'Finance', to: routes.admin.finance, description: 'Reports' },
  {
    label: 'Trading Activity',
    to: routes.admin.tradingActivity,
    description: 'Read-only order monitor',
  },
  {
    label: 'Brokers',
    to: routes.admin.brokers,
    description: 'Liquidity links',
  },
  {
    label: 'Payments',
    to: routes.admin.payments,
    description: 'Gateway status',
  },
  {
    label: 'Security',
    to: routes.admin.security,
    description: 'Roles and access',
  },
  { label: 'Content', to: routes.admin.content, description: 'Website copy' },
  { label: 'Support', to: routes.admin.support, description: 'Tickets' },
  { label: 'System', to: routes.admin.system, description: 'Maintenance' },
]

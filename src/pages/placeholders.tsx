import {
  PlaceholderScreen,
  type ScreenMeta,
} from '../components/ui/PlaceholderScreen'

function screen(meta: ScreenMeta) {
  return function PlaceholderRoute() {
    return <PlaceholderScreen {...meta} />
  }
}

export const MarketsPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'Markets',
  summary: 'Reserved for the approved markets discovery experience.',
  designRef: 'gth_markets_discover',
})

export const InvestPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'Invest',
  summary:
    'Reserved for the public investment page. Live funding is not connected.',
  designRef: 'gth_public_investment_page_desktop',
})

export const HowItWorksPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'How it works',
  summary:
    'Reserved for the product explanation. Copy must separate live accounts from demo accounts.',
  designRef: 'gth_unified_homepage_desktop',
})

export const LearnPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'Learn',
  summary: 'Reserved for the learning hub.',
  designRef: 'gth_support_learning_hub',
})

export const AboutPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'About us',
  summary:
    'Reserved for the company profile. No regulatory approval is claimed from this screen.',
  designRef: 'gth_homepage',
})

export const ContactPage = screen({
  audience: 'Public',
  eyebrow: 'Public website',
  title: 'Contact',
  summary:
    'Reserved for the contact form. This foundation does not submit messages.',
  designRef: 'gth_homepage',
})

export const RegisterPage = screen({
  audience: 'Authentication',
  eyebrow: 'Account access',
  title: 'Registration',
  summary:
    'Account opening is not implemented. Identity documents are not collected here.',
  designRef: 'gth_customer_registration',
})

export const RecoverPage = screen({
  audience: 'Authentication',
  eyebrow: 'Account access',
  title: 'Account recovery',
  summary: 'Recovery is not connected to an identity provider.',
  designRef: 'gth_account_verification_recovery',
})

export const TradePage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Trade',
  summary:
    'The order ticket will live here. Submission is hard-disabled in the trading service.',
  designRef: 'gth_trade_buy_sell',
})

export const PortfolioPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Portfolio',
  summary:
    'Reserved for positions and profit-and-loss. Balances cannot be edited from the interface.',
  designRef: 'gth_portfolio_pnl',
})

export const WatchlistPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Watchlist',
  summary: 'Reserved for saved instruments.',
  designRef: 'gth_investment_watchlist',
})

export const TransfersPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Transfers',
  summary:
    'Reserved for a fictional ledger view. Deposits and withdrawals are disabled.',
  designRef: 'gth_simulated_transfers_history',
})

export const CustomerSecurityPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Verification and security',
  summary:
    'Reserved for security preferences. Document upload is out of scope.',
  designRef: 'gth_verification_security',
})

export const CustomerSupportPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Support',
  summary: 'Reserved for customer support and learning.',
  designRef: 'gth_support_learning_hub',
})

export const CustomerMarketsPage = screen({
  audience: 'Customer',
  eyebrow: 'Customer workspace',
  title: 'Discover markets',
  summary:
    'Reserved for the signed-in market browser, using the same fictional quote service.',
  designRef: 'gth_markets_discover',
})

export const AdminOverviewPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Administrator overview',
  summary:
    'Reserved for the operations summary. No live operational controls are wired.',
  designRef: 'gth_administrator_overview',
})

export const AdminCustomersPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Customers',
  summary: 'Reserved for the customer directory.',
  designRef: 'gth_admin_customer_management',
})

export const AdminKycPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'KYC and compliance',
  summary:
    'Reserved for a review queue. This build does not receive identity documents.',
  designRef: 'gth_admin_kyc_compliance',
})

export const AdminFinancePage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Financial operations',
  summary:
    'Reserved for reports. No payment or ledger integration is configured.',
  designRef: 'gth_admin_financial_operations',
})

export const AdminBrokersPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Brokerage Infrastructure',
  summary:
    "Reserved for the brokerage's execution infrastructure status. No execution API is configured.",
  designRef: 'gth_broker_management_system',
})

export const AdminPaymentsPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Payment gateways',
  summary: 'Reserved for gateway status. No payment provider is configured.',
  designRef: 'gth_admin_payment_gateways',
})

export const AdminSecurityPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Security and roles',
  summary:
    'Reserved for role management. Browser checks are not an authorisation system.',
  designRef: 'gth_admin_security_rbac',
})

export const AdminContentPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Content',
  summary: 'Reserved for website content management.',
  designRef: 'gth_admin_content_management',
})

export const AdminSupportPage = screen({
  audience: 'Administrator',
  eyebrow: 'Operations',
  title: 'Support tickets',
  summary: 'Reserved for the support desk.',
  designRef: 'gth_admin_support_tickets',
})

export const AdminSystemPage = screen({
  audience: 'System',
  eyebrow: 'Operations',
  title: 'System status',
  summary: 'Reserved for maintenance and fault states.',
  designRef: 'gth_system_error_maintenance_suite',
})

export const MaintenancePage = screen({
  audience: 'System',
  eyebrow: 'System',
  title: 'Maintenance',
  summary: 'Reserved for the planned maintenance notice.',
  designRef: 'gth_system_error_maintenance_suite',
})

export const UnavailablePage = screen({
  audience: 'System',
  eyebrow: 'System',
  title: 'Service unavailable',
  summary: 'Reserved for the internal fault presentation.',
  designRef: 'gth_system_error_maintenance_suite',
})

export const NotFoundPage = screen({
  audience: 'System',
  eyebrow: 'System',
  title: 'Page not found',
  summary: 'This address is not part of the approved route map.',
  designRef: 'gth_system_error_maintenance_suite',
})

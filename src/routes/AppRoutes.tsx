import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import { routes } from '../config/routes'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { ComingSoonGate, RequireRole } from './guards'

// Public pages
const HomePage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.HomePage })),
)
const InvestPage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.InvestPage })),
)
const HowItWorksPage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.HowItWorksPage })),
)
const LearnPage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.LearnPage })),
)
const AboutPage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.AboutPage })),
)
const ContactPage = lazy(() =>
  import('../pages/PublicPages').then((m) => ({ default: m.ContactPage })),
)

// Auth pages
const LoginPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.RegisterPage })),
)
const VerifyEmailPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.VerifyEmailPage })),
)
const ForgotPasswordPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.ForgotPasswordPage })),
)
const ResetPasswordPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.ResetPasswordPage })),
)
const RecoverPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.RecoverPage })),
)
const TwoFactorPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.TwoFactorPage })),
)
const RecoveryCodesPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.RecoveryCodesPage })),
)
const AdminLoginPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminMfaPage = lazy(() =>
  import('../pages/authPages').then((m) => ({ default: m.AdminMfaPage })),
)

// Customer pages
const CustomerOverviewPage = lazy(() =>
  import('../pages/customer/CustomerOverviewAndMarkets').then((m) => ({
    default: m.CustomerOverviewPage,
  })),
)
const CustomerMarketsPage = lazy(() =>
  import('../pages/customer/CustomerOverviewAndMarkets').then((m) => ({
    default: m.CustomerMarketsPage,
  })),
)
const WatchlistPage = lazy(() =>
  import('../pages/customer/CustomerOverviewAndMarkets').then((m) => ({
    default: m.WatchlistPage,
  })),
)
const TradePage = lazy(() =>
  import('../pages/customer/CustomerTradingAndAccount').then((m) => ({
    default: m.TradePage,
  })),
)
const PortfolioPage = lazy(() =>
  import('../pages/customer/CustomerTradingAndAccount').then((m) => ({
    default: m.PortfolioPage,
  })),
)
const TransfersPage = lazy(() =>
  import('../pages/customer/CustomerTradingAndAccount').then((m) => ({
    default: m.TransfersPage,
  })),
)
const CustomerSecurityPage = lazy(() =>
  import('../pages/customer/CustomerTradingAndAccount').then((m) => ({
    default: m.CustomerSecurityPage,
  })),
)
const CustomerSupportPage = lazy(() =>
  import('../pages/customer/CustomerTradingAndAccount').then((m) => ({
    default: m.CustomerSupportPage,
  })),
)
const CustomerHistoryPage = lazy(() =>
  import('../pages/customer/CustomerHistoryPage').then((m) => ({
    default: m.CustomerHistoryPage,
  })),
)

// Admin pages
const AdminOverviewPage = lazy(() =>
  import('../pages/admin/AdminCorePages').then((m) => ({
    default: m.AdminOverviewPage,
  })),
)
const AdminCustomersPage = lazy(() =>
  import('../pages/admin/AdminCorePages').then((m) => ({
    default: m.AdminCustomersPage,
  })),
)
const AdminKycPage = lazy(() =>
  import('../pages/admin/AdminCorePages').then((m) => ({
    default: m.AdminKycPage,
  })),
)
const AdminFinancePage = lazy(() =>
  import('../pages/admin/AdminCorePages').then((m) => ({
    default: m.AdminFinancePage,
  })),
)
const AdminBrokersPage = lazy(() =>
  import('../pages/admin/AdminIntegrations').then((m) => ({
    default: m.AdminBrokersPage,
  })),
)
const AdminPaymentsPage = lazy(() =>
  import('../pages/admin/AdminIntegrations').then((m) => ({
    default: m.AdminPaymentsPage,
  })),
)
const AdminContentPage = lazy(() =>
  import('../pages/admin/AdminPlatformAndSecurity').then((m) => ({
    default: m.AdminContentPage,
  })),
)
const AdminSupportPage = lazy(() =>
  import('../pages/admin/AdminPlatformAndSecurity').then((m) => ({
    default: m.AdminSupportPage,
  })),
)
const AdminSecurityPage = lazy(() =>
  import('../pages/admin/AdminPlatformAndSecurity').then((m) => ({
    default: m.AdminSecurityPage,
  })),
)
const StatusListPage = lazy(() =>
  import('../pages/foundationPages').then((m) => ({
    default: m.StatusListPage,
  })),
)
const AdminTradingActivityPage = lazy(() =>
  import('../pages/admin/AdminTradingActivityPage').then((m) => ({
    default: m.AdminTradingActivityPage,
  })),
)

// System pages
const ComingSoonPage = lazy(() =>
  import('../pages/systemPages').then((m) => ({ default: m.ComingSoonPage })),
)
const SessionExpiredPage = lazy(() =>
  import('../pages/systemPages').then((m) => ({
    default: m.SessionExpiredPage,
  })),
)
const AccountSuspendedPage = lazy(() =>
  import('../pages/systemPages').then((m) => ({
    default: m.AccountSuspendedPage,
  })),
)
const AccessDeniedPage = lazy(() =>
  import('../pages/systemPages').then((m) => ({ default: m.AccessDeniedPage })),
)
const MaintenancePage = lazy(() =>
  import('../pages/systemPages').then((m) => ({ default: m.MaintenancePage })),
)
const UnavailablePage = lazy(() =>
  import('../pages/systemPages').then((m) => ({ default: m.UnavailablePage })),
)
const NotFoundPage = lazy(() =>
  import('../pages/systemPages').then((m) => ({ default: m.NotFoundPage })),
)

function Pending() {
  return <Spinner label="Loading screen" />
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Pending />}>
      <Routes>
        <Route element={<ComingSoonGate />}>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path={routes.invest} element={<InvestPage />} />
            <Route path={routes.markets} element={<InvestPage />} />
            <Route path={routes.howItWorks} element={<HowItWorksPage />} />
            <Route path={routes.learn} element={<LearnPage />} />
            <Route path={routes.about} element={<AboutPage />} />
            <Route path={routes.contact} element={<ContactPage />} />
            <Route path={routes.comingSoon} element={<ComingSoonPage />} />
            <Route
              path={routes.sessionExpired}
              element={<SessionExpiredPage />}
            />
            <Route
              path={routes.accountSuspended}
              element={<AccountSuspendedPage />}
            />
            <Route path={routes.accessDenied} element={<AccessDeniedPage />} />
            <Route path={routes.maintenance} element={<MaintenancePage />} />
            <Route path={routes.unavailable} element={<UnavailablePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<AuthLayout />}>
            <Route path={routes.login} element={<LoginPage />} />
            <Route path={routes.register} element={<RegisterPage />} />
            <Route path={routes.verifyEmail} element={<VerifyEmailPage />} />
            <Route
              path={routes.forgotPassword}
              element={<ForgotPasswordPage />}
            />
            <Route
              path={routes.resetPassword}
              element={<ResetPasswordPage />}
            />
            <Route path={routes.recover} element={<RecoverPage />} />
            <Route path={routes.twoFactor} element={<TwoFactorPage />} />
            <Route
              path={routes.recoveryCodes}
              element={<RecoveryCodesPage />}
            />
            <Route path={routes.admin.login} element={<AdminLoginPage />} />
            <Route path={routes.admin.mfa} element={<AdminMfaPage />} />
          </Route>
          <Route element={<RequireRole role="customer" />}>
            <Route element={<CustomerLayout />}>
              <Route
                path={routes.customer.root}
                element={<CustomerOverviewPage />}
              />
              <Route
                path={routes.customer.markets}
                element={<CustomerMarketsPage />}
              />
              <Route path={routes.customer.trade} element={<TradePage />} />
              <Route
                path={routes.customer.portfolio}
                element={<PortfolioPage />}
              />
              <Route
                path={routes.customer.watchlist}
                element={<WatchlistPage />}
              />
              <Route
                path={routes.customer.transfers}
                element={<TransfersPage />}
              />
              <Route
                path={routes.customer.history}
                element={<CustomerHistoryPage />}
              />
              <Route
                path={routes.customer.security}
                element={<CustomerSecurityPage />}
              />
              <Route
                path={routes.customer.support}
                element={<CustomerSupportPage />}
              />
            </Route>
          </Route>
          <Route element={<RequireRole role="administrator" />}>
            <Route element={<AdminLayout />}>
              <Route path={routes.admin.root} element={<AdminOverviewPage />} />
              <Route
                path={routes.admin.customers}
                element={<AdminCustomersPage />}
              />
              <Route path={routes.admin.kyc} element={<AdminKycPage />} />
              <Route
                path={routes.admin.finance}
                element={<AdminFinancePage />}
              />
              <Route
                path={routes.admin.tradingActivity}
                element={<AdminTradingActivityPage />}
              />
              <Route
                path={routes.admin.brokers}
                element={<AdminBrokersPage />}
              />
              <Route
                path={routes.admin.payments}
                element={<AdminPaymentsPage />}
              />
              <Route
                path={routes.admin.security}
                element={<AdminSecurityPage />}
              />
              <Route
                path={routes.admin.content}
                element={<AdminContentPage />}
              />
              <Route
                path={routes.admin.support}
                element={<AdminSupportPage />}
              />
              <Route
                path={routes.admin.system}
                element={<StatusListPage title="Integration status" />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

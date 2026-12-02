# Global Trade Hyperliquid — Route Inventory

Defined in `src/config/routes.ts` and wired in `src/routes/AppRoutes.tsx`.

**Inventory count:** 43 explicit URL paths across public/system (13), authentication (10), customer (9), and administrator (11) routes, plus one wildcard not-found route (44 route entries total). `/invest` and `/markets` are distinct paths that render the same discovery page.

## Public Routes (`PublicLayout`)

| Path            | Component        | Notes                                                                   |
| :-------------- | :--------------- | :---------------------------------------------------------------------- |
| `/`             | `HomePage`       | Unified hero, categories, services, learning, about, contact            |
| `/invest`       | `InvestPage`     | 6 asset classes, search/filters, illustrative chart, risk & broker info |
| `/markets`      | `InvestPage`     | Alias to public investment discovery                                    |
| `/how-it-works` | `HowItWorksPage` | Onboarding & Live/Demo separation overview                              |
| `/learn`        | `LearnPage`      | Digital learning modules                                                |
| `/about`        | `AboutPage`      | Company overview & principles                                           |
| `/contact`      | `ContactPage`    | Contact information & local-only, non-submitting preview form           |
| `/coming-soon`  | `ComingSoonPage` | Pre-launch page (`VITE_COMING_SOON=true` target)                        |

## Authentication & System Routes

| Path                 | Layout         | Component                                                             |
| :------------------- | :------------- | :-------------------------------------------------------------------- |
| `/login`             | `AuthLayout`   | `LoginPage` (fictional dev session only; disabled in production)      |
| `/register`          | `AuthLayout`   | `RegisterPage` (preview; no account is created)                       |
| `/verify-email`      | `AuthLayout`   | `VerifyEmailPage` (preview; no email is sent)                         |
| `/forgot-password`   | `AuthLayout`   | `ForgotPasswordPage` (preview; no email is sent)                      |
| `/reset-password`    | `AuthLayout`   | `ResetPasswordPage` (preview; no password is changed)                 |
| `/recover`           | `AuthLayout`   | `RecoverPage` (preview; no recovery request is sent)                  |
| `/2fa`               | `AuthLayout`   | `TwoFactorPage` (preview; no code is verified)                        |
| `/recovery-codes`    | `AuthLayout`   | `RecoveryCodesPage` (preview; no code is verified)                    |
| `/admin/login`       | `AuthLayout`   | `AdminLoginPage` (fictional dev session only; disabled in production) |
| `/admin/mfa`         | `AuthLayout`   | `AdminMfaPage` (preview; no code is verified)                         |
| `/session-expired`   | `PublicLayout` | `SessionExpiredPage`                                                  |
| `/account-suspended` | `PublicLayout` | `AccountSuspendedPage`                                                |
| `/access-denied`     | `PublicLayout` | `AccessDeniedPage`                                                    |
| `/maintenance`       | `PublicLayout` | `MaintenancePage`                                                     |
| `/unavailable`       | `PublicLayout` | `UnavailablePage` (500)                                               |
| `*`                  | `PublicLayout` | `NotFoundPage` (404)                                                  |

## Customer Workspace (`RequireRole role="customer"` + `CustomerLayout`)

- `/app` (`CustomerOverviewPage`), `/app/markets` (`CustomerMarketsPage`), `/app/trade` (`TradePage`), `/app/portfolio` (`PortfolioPage`), `/app/watchlist` (`WatchlistPage`), `/app/transfers` (`TransfersPage`), `/app/history` (`CustomerHistoryPage`), `/app/security` (`CustomerSecurityPage`), `/app/support` (`CustomerSupportPage`). Transaction and order history uses clearly labeled fictional Demo fixtures; Live history remains unavailable until backend integration.

## Administrator Workspace (`RequireRole role="administrator"` + `AdminLayout`)

- `/admin` (`AdminOverviewPage`), `/admin/customers` (`AdminCustomersPage`), `/admin/kyc` (`AdminKycPage`), `/admin/finance` (`AdminFinancePage`), `/admin/trading-activity` (`AdminTradingActivityPage`), `/admin/brokers` (`AdminBrokersPage`), `/admin/payments` (`AdminPaymentsPage`), `/admin/content` (`AdminContentPage`), `/admin/support` (`AdminSupportPage`), `/admin/security` (`AdminSecurityPage`), `/admin/system` (`StatusListPage`). Trading activity, reports, and other administrative records remain unavailable until verified backend and broker sources exist; browser-side role checks do not authorize operational access.

# Global Trade Hyperliquid — Route Inventory

Defined in `src/config/routes.ts` and wired in `src/routes/AppRoutes.tsx`.
This inventory was refreshed against the current route configuration and page implementations.

## Public Routes (`PublicLayout`)

| Path | Component | Current behavior / notes |
| :--- | :--- | :--- |
| `/` | `HomePage` | Public landing page with platform overview, services, learning and enquiry links. |
| `/invest` | `InvestPage` | Public asset discovery across six classes; charts and quotes are illustrative pending licensed market-data integration. |
| `/markets` | `InvestPage` | Alias displaying the same public investment discovery page as `/invest`. |
| `/how-it-works` | `HowItWorksPage` | Explains brokerage-platform onboarding, service availability, and Live/Demo separation. |
| `/learn` | `LearnPage` | Public learning modules. |
| `/about` | `AboutPage` | Company overview and platform principles. |
| `/contact` | `ContactPage` | Enquiry form submits support tickets to the backend; includes validation, character limit, loading, error and confirmation states. |
| `/coming-soon` | `ComingSoonPage` | Coming-soon screen; public routes can be gated by `VITE_COMING_SOON=true`. |
| `/session-expired` | `SessionExpiredPage` | Session expiry information. |
| `/account-suspended` | `AccountSuspendedPage` | Suspended account information. |
| `/access-denied` | `AccessDeniedPage` | Access denied information. |
| `/maintenance` | `MaintenancePage` | Maintenance notice. |
| `/unavailable` | `UnavailablePage` | Service unavailable / error state. |
| `*` | `NotFoundPage` | Public not-found route. |

## Authentication Routes (`AuthLayout`)

| Path | Component | Current behavior / notes |
| :--- | :--- | :--- |
| `/login` | `LoginPage` | Supabase customer or provisioned administrator authentication when configured; fictional development auth only in permitted local development. |
| `/register` | `RegisterPage` | Supabase-backed standard customer registration and account onboarding when configured. |
| `/verify-email` | `VerifyEmailPage` | Static explanatory screen; not an independent resend/verification workflow. Supabase handles email confirmation. |
| `/forgot-password` | `ForgotPasswordPage` | Sends Supabase password recovery email when configured; preview notice otherwise. |
| `/auth/reset-password` | `ResetPasswordPage` | Validates recovery session and allows password update; route matches Supabase recovery redirect. |
| `/recover` | `RecoverPage` | Separate recovery information/preview screen; not the active password-reset callback route. |
| `/admin/login` | `AdminLoginPage` | Administrator login restricted to provisioned administrator accounts. |

## Customer Workspace (`RequireRole role="customer"` + `CustomerLayout`)

- `/app` — `CustomerOverviewPage`
- `/app/markets` — `CustomerMarketsPage`
- `/app/trade` — `TradePage` (trade UI only; live execution disabled)
- `/app/portfolio` — `PortfolioPage` (live brokerage data not connected)
- `/app/watchlist` — `WatchlistPage`
- `/app/transfers` — `TransfersPage` (authenticated manual EFT deposit/withdrawal requests with POP upload; Demo funding is disabled)
- `/app/history` — `CustomerHistoryPage` (live order/transaction history unavailable until backend integration)
- `/app/security` — `CustomerSecurityPage` (backend-backed profile and account status; KYC uploads disabled)
- `/app/support` — `CustomerSupportPage`

The fictional `/demo` workspace uses `PublicDemoLayout` and remains separate from backend customer authentication/data.

## Administrator Workspace (`RequireRole role="administrator"` + `AdminLayout`)

- `/admin` (`AdminOverviewPage`), `/admin/customers` (`AdminCustomersPage`), `/admin/finance` (`AdminFinancePage`), `/admin/trading-activity` (`AdminTradingActivityPage`), `/admin/brokers` (`AdminIntegrationsPage`), `/admin/payments` (`AdminPaymentsPage`), `/admin/content` (`AdminContentPage`), `/admin/support` (`AdminSupportPage`), `/admin/system` (`StatusListPage`). `/admin/security` is retained as a redirect alias to `/admin`. Trading activity, reports, and other administrative records remain unavailable until verified backend sources exist; browser-side role checks do not authorize operational access.

Administrator authentication uses Supabase email/password plus the server-side administrator role check. MFA enrollment, challenges, and `aal2` enforcement are not part of the current model.

## Release and product limitations

- Market quotes/charts remain illustrative until a licensed data provider is selected, contracted and integrated.
- Manual EFT deposits and withdrawals are enabled only after the hosted database migrations, storage policies, Auth settings, and administrator controls are verified. Live order execution and live portfolio/order data remain disabled until a broker/execution integration is connected; market-data API activation alone is not sufficient. Payment gateways and KYC document collection remain disabled.
- Public enquiry tickets persist in the backend; email notifications require SMTP configuration.
- Authentication and recovery email delivery depend on hosted Supabase Auth and SMTP configuration.

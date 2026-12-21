import { Link, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { routes } from '../config/routes'
import { AuthMotion } from '../components/auth/AuthMotion'
import { MarketFeedBackground } from '../components/public/MarketFeedBackground'

export function AuthLayout() {
  const { pathname } = useLocation()
  const formWidth =
    pathname === routes.register ? 'max-w-[35rem]' : 'max-w-[27.5rem]'

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-surface-lowest text-on-surface">
      <AuthMotion />
      <MarketFeedBackground variant="auth" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-surface-lowest/75 via-surface-lowest/55 to-surface-lowest/80" />

      <header className="relative z-10 flex h-20 items-center justify-between border-b border-white/8 bg-surface-lowest/80 px-page backdrop-blur-xl md:px-page-desktop">
        <div className="flex items-center gap-4">
          <Link
            to={routes.home}
            className="rounded-lg bg-surface-high/70 p-1.5 ring-1 ring-white/10"
          >
            <Logo compact />
          </Link>
          <Link
            to={routes.home}
            className="hidden font-label text-xs text-on-surface-variant hover:text-primary sm:inline-flex"
          >
            ← Back to Homepage
          </Link>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-surface-high/70 px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-primary-container" />
          <span className="label-micro font-semibold text-primary">
            GTH Access Portal
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-page py-10 md:py-14">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-surface-high/80 px-3.5 py-1.5">
          <span className="h-2 w-2 rounded-full bg-primary-container" />
          <span className="label-micro font-semibold text-primary">
            Dual Live &amp; Demo Access
          </span>
        </div>
        <div
          className={`gth-auth-card glass-panel w-full ${formWidth} border border-white/10 bg-surface-low/95 p-6 shadow-float`}
        >
          <Outlet />
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/8 bg-surface-lowest px-page py-4 text-xs text-text-muted md:px-page-desktop">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>
            Global Trade Hyperliquid (GTH) · Sandton, Johannesburg, South Africa
          </span>
          <span>support@globaltradehyperliquid.com</span>
        </div>
      </footer>
    </div>
  )
}

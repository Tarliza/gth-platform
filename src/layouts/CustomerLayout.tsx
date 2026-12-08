import {
  ArrowLeftRight,
  Bookmark,
  Briefcase,
  CandlestickChart,
  Compass,
  HelpCircle,
  History,
  LayoutDashboard,
  Shield,
} from 'lucide-react'
import { useState, type Dispatch, type SetStateAction } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { AccountModeSwitch } from '../components/customer/AccountModeSwitch'
import { Logo } from '../components/ui/Logo'
import { SideNav } from '../components/ui/SideNav'
import { customerNav, routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import type { AccountMode } from '../types/domain'

export interface CustomerOutletContext {
  accountMode: AccountMode
  demoWatchlist: string[]
  setDemoWatchlist: Dispatch<SetStateAction<string[]>>
}

const customerIcons = [
  LayoutDashboard,
  Compass,
  CandlestickChart,
  Briefcase,
  Bookmark,
  ArrowLeftRight,
  History,
  Shield,
  HelpCircle,
]

export function CustomerLayout() {
  const { session, signOut } = useSession()
  const [mode, setMode] = useState<AccountMode>(session?.accountMode ?? 'demo')
  const [demoWatchlist, setDemoWatchlist] = useState<string[]>([
    'BTC/USD',
    'ETH/USD',
    'JSE40',
  ])

  const navWithIcons = customerNav.map((item, idx) => ({
    ...item,
    icon: customerIcons[idx],
  }))

  return (
    <div className="min-h-screen bg-surface-lowest text-on-surface lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col justify-between border-b border-white/8 bg-panel p-4 lg:border-r lg:border-b-0">
        <div>
          <Link to={routes.home} className="mb-6 flex items-center gap-3">
            <Logo compact />
            <span className="hidden text-xs text-text-muted lg:block">
              <strong className="block text-sm text-on-surface">
                GTH Portal
              </strong>
              Investment Desk
            </span>
          </Link>
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-surface-low px-3 py-2">
            <span
              className={`h-2 w-2 rounded-full ${
                mode === 'demo' ? 'bg-primary-container' : 'bg-warning'
              }`}
            />
            <span className="label-micro font-semibold text-on-surface">
              {mode === 'demo' ? 'Demo Environment' : 'Live Environment'}
            </span>
          </div>
          <SideNav items={navWithIcons} label="Customer" />
        </div>

        <div className="mt-6 hidden rounded-xl border border-white/8 bg-surface-low p-2 text-xs lg:block">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-on-surface">
              {mode === 'demo' ? 'Demo Mode Active' : 'Live Mode'}
            </span>
            <span
              className={`label-micro ${mode === 'demo' ? 'text-primary' : 'text-warning'}`}
            >
              {mode.toUpperCase()}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-text-muted">
            {mode === 'demo'
              ? 'Fictional practice funds isolated from real-money accounts.'
              : 'Verification & backend integration required before live execution.'}
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 bg-surface-lowest/90 px-page py-2 backdrop-blur-xl md:px-page-desktop">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 label-micro font-semibold ${
                mode === 'demo'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-warning/10 text-warning'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'demo' ? 'bg-primary-container' : 'bg-warning'
                }`}
              />
              {mode === 'demo'
                ? 'DEMO MODE — FICTIONAL FUNDS ONLY'
                : 'LIVE MODE — VERIFICATION & BACKEND REQUIRED'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <AccountModeSwitch mode={mode} onChange={setMode} />
            <span className="hidden text-xs text-text-muted sm:inline">
              {session?.displayName}
            </span>
            <button
              type="button"
              className="rounded-md border border-white/10 px-3 py-1.5 font-label text-xs text-on-surface-variant hover:text-on-surface"
              onClick={() => void signOut()}
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="gth-page-enter flex-1 bg-surface px-page py-6 md:px-page-desktop">
          <Outlet
            context={{ accountMode: mode, demoWatchlist, setDemoWatchlist }}
          />
        </main>
      </div>
    </div>
  )
}

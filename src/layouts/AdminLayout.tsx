import {
  CandlestickChart,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Network,
  Users,
} from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { SideNav } from '../components/ui/SideNav'
import { adminNav, routes } from '../config/routes'
import { useSession } from '../hooks/useSession'

const adminIcons = [
  LayoutDashboard,
  Users,
  Landmark,
  CandlestickChart,
  Network,
  Landmark,
  LifeBuoy,
]

export function AdminLayout() {
  const { session, signOut } = useSession()
  const navWithIcons = adminNav.map((item, idx) => ({
    ...item,
    icon: adminIcons[idx],
  }))

  return (
    <div className="min-h-screen bg-surface-lowest text-on-surface lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col justify-between border-b border-white/8 bg-panel p-4 lg:border-r lg:border-b-0">
        <div>
          <Link
            to={routes.home}
            className="mb-6 flex items-center gap-3 rounded-lg bg-surface-high/70 p-1.5 ring-1 ring-white/10"
          >
            <Logo compact />
            <span className="hidden text-xs text-text-muted lg:block">
              <strong className="block text-sm text-on-surface">
                GTH Operations
              </strong>
              Admin Console
            </span>
          </Link>
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-surface-low px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-secondary" />
            <span className="label-micro font-semibold text-secondary">
              Read-Only Ops Portal
            </span>
          </div>
          <SideNav items={navWithIcons} label="Administrator" mobileGrid />
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 bg-surface-lowest/90 px-page py-2 backdrop-blur-xl md:px-page-desktop">
          <span className="hidden">
            ADMINISTRATOR CONSOLE · STRICT READ-ONLY BALANCE POLICY
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1 label-micro font-semibold text-secondary">
            READ-ONLY OPS PORTAL · STRICT READ-ONLY BALANCE POLICY
          </span>
          <div className="flex items-center gap-4">
            <span className="text-xs text-text-muted">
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

        <main className="gth-page-enter flex flex-1 flex-col gap-6 bg-surface px-page py-6 md:px-page-desktop">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

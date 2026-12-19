import { ExploreDemoLink } from './ExploreDemoLink'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { appEnvironment } from '../../config/env'
import { publicNav, routes } from '../../config/routes'
import { classNames } from '../../utils/format'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

export function PublicHeader() {
  const [open, setOpen] = useState(false)
  const [currency, setCurrency] = useState<'ZAR' | 'USD'>('ZAR')

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-surface-lowest/90 backdrop-blur-xl shadow-[0_1px_12px_rgba(0,0,0,0.4)]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-page md:px-page-desktop">
        <div className="flex items-center gap-6">
          <NavLink to={routes.home} aria-label="GTH home">
            <Logo compact />
          </NavLink>
          <nav
            className="hidden items-center gap-4 xl:flex"
            aria-label="Public"
          >
            {publicNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  classNames(
                    'px-1 py-1 font-label text-xs font-medium transition-colors duration-200 ease-out',
                    isActive
                      ? 'font-bold text-primary'
                      : 'text-on-surface-variant hover:text-on-surface',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="hidden items-center rounded-full bg-surface-mid p-0.5 sm:flex"
            role="group"
            aria-label="Display currency"
          >
            {(['ZAR', 'USD'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                aria-pressed={currency === curr}
                onClick={() => setCurrency(curr)}
                className={classNames(
                  'gth-button rounded-full px-2.5 py-1 font-label text-[11px] font-semibold',
                  currency === curr
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
              >
                {curr === 'ZAR' ? 'ZAR (R)' : 'USD ($)'}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-2 rounded-full bg-surface-high/70 px-3 py-1 md:flex">
            <span className="h-2 w-2 rounded-full bg-primary-container" />
            <span className="label-micro font-semibold text-primary">
              {appEnvironment.comingSoon ? 'Pre-launch' : 'Platform Preview'}
            </span>
          </div>

          <ExploreDemoLink />
          <NavLink
            to={routes.login}
            className="hidden px-3 py-2 font-label text-xs font-semibold text-on-surface-variant hover:text-on-surface lg:inline-flex"
          >
            Login
          </NavLink>
          <NavLink to={routes.register} className="hidden sm:inline-flex">
            <Button>Get Started</Button>
          </NavLink>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 xl:hidden"
            aria-expanded={open}
            aria-controls="public-mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="public-mobile-nav"
          className="flex flex-col gap-2 border-t border-white/8 bg-surface-lowest px-page py-4 xl:hidden"
          aria-label="Public mobile"
        >
          {publicNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-on-surface hover:bg-surface-high"
            >
              {item.label}
            </NavLink>
          ))}
          <div className="mt-2 flex items-center gap-2 border-t border-white/8 pt-2">
            <NavLink
              to={routes.login}
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/10 px-4 py-2 text-sm text-on-surface"
            >
              Login
            </NavLink>
            <NavLink to={routes.register} onClick={() => setOpen(false)}>
              <Button>Get Started</Button>
            </NavLink>
          </div>
        </nav>
      ) : null}
    </header>
  )
}

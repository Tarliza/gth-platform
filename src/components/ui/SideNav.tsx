import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { NavItem } from '../../config/routes'
import { classNames } from '../../utils/format'

export interface SideNavItem extends NavItem {
  icon?: LucideIcon
}

export function SideNav({
  items,
  label,
  mobileGrid = false,
}: {
  items: SideNavItem[]
  label: string
  mobileGrid?: boolean
}) {
  return (
    <nav
      className={
        mobileGrid
          ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-col'
          : 'flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible'
      }
      aria-label={label}
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={
              item.to === '/app' || item.to === '/admin' || item.to === '/demo'
            }
            className={({ isActive }) =>
              classNames(
                'flex min-w-fit items-center gap-3 rounded-lg px-3 py-2 text-sm transition-[color,background-color] duration-200 ease-out',
                isActive
                  ? 'bg-primary/12 font-semibold text-primary'
                  : 'text-on-surface-variant hover:bg-surface-high hover:text-on-surface',
              )
            }
          >
            {Icon ? <Icon size={16} className="shrink-0" /> : null}
            <span>
              <span className="block">{item.label}</span>
              <span className="hidden text-[11px] opacity-70 lg:block">
                {item.description}
              </span>
            </span>
          </NavLink>
        )
      })}
    </nav>
  )
}

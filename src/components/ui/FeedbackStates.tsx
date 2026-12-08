import { AlertTriangle, Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { classNames } from '../../utils/format'
import { Button } from './Button'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={classNames(
        'animate-pulse rounded-md bg-surface-high/80',
        className,
      )}
      aria-hidden="true"
    />
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="glass-panel flex flex-col items-center justify-center p-10 text-center">
      <Inbox size={28} className="text-text-muted" />
      <h3 className="mt-4 text-lg font-semibold text-text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-text-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export function ErrorState({
  title = 'Unable to load section',
  description,
  onRetry,
}: {
  title?: string
  description: string
  onRetry?: () => void
}) {
  return (
    <div
      className="glass-panel flex flex-col items-start gap-4 border border-negative/30 p-6"
      role="alert"
    >
      <div className="flex items-center gap-2 text-negative">
        <AlertTriangle size={18} />
        <h3 className="text-base font-semibold">{title}</h3>
      </div>
      <p className="text-sm text-text-muted">{description}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}

export function Tooltip({
  text,
  children,
}: {
  text: string
  children: ReactNode
}) {
  return (
    <span className="group relative inline-flex items-center">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-panel-raised px-2.5 py-1 text-xs text-text-primary shadow-float ring-1 ring-white/10 group-hover:block group-focus-within:block"
      >
        {text}
      </span>
    </span>
  )
}

export function ResponsiveContainer({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={classNames(
        'mx-auto w-full max-w-7xl px-page md:px-page-desktop',
        className,
      )}
    >
      {children}
    </div>
  )
}

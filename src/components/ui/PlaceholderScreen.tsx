import { Link } from 'react-router-dom'
import { Badge } from './Badge'

export interface ScreenMeta {
  eyebrow: string
  title: string
  summary: string
  designRef: string
  audience:
    'Public' | 'Customer' | 'Administrator' | 'Authentication' | 'System'
}

export function PlaceholderScreen({
  eyebrow,
  title,
  summary,
  designRef,
  audience,
}: ScreenMeta) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div>
        <p className="label-micro text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-primary md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-text-muted">{summary}</p>
      </div>
      <div className="glass-panel flex flex-wrap items-center gap-3 p-4">
        <Badge tone="warning">Foundation placeholder</Badge>
        <Badge>{audience}</Badge>
        <Badge tone="positive">Simulated data only</Badge>
        <span className="font-label text-xs text-on-surface-variant">
          Design reference: {designRef}
        </span>
      </div>
      <p className="text-sm text-on-surface-variant">
        This route is reserved for an approved interface. Screen implementation
        waits for project owner approval. Live orders, payments, broker calls,
        and identity-document collection are not available.
      </p>
      <Link
        className="w-fit text-sm font-semibold text-primary hover:underline"
        to="/"
      >
        Back to foundation home
      </Link>
    </div>
  )
}

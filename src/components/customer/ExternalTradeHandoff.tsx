import { ExternalLink } from 'lucide-react'
import { appEnvironment } from '../../config/env'
import { Button } from '../ui/Button'

export function ExternalTradeHandoff({
  label = 'Open external trading',
}: {
  label?: string
}) {
  if (!appEnvironment.externalTradeUrl) {
    return (
      <Button variant="secondary" disabled title="External trade URL is pending">
        Trading handoff pending
      </Button>
    )
  }

  return (
    <a
      href={appEnvironment.externalTradeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex flex-col items-start gap-1"
    >
      <span className="text-xs text-text-muted">
        Balances and execution are handled externally.
      </span>
      <span className="gth-button inline-flex items-center gap-2 rounded-md bg-action px-4 py-2 font-label text-sm font-semibold text-on-primary-container shadow-glow hover:bg-action-hover">
        {label} <ExternalLink size={16} />
      </span>
    </a>
  )
}

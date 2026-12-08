import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { routes } from '../config/routes'

function SystemNotice({
  eyebrow,
  title,
  description,
  tone = 'warning',
  actions,
}: {
  eyebrow: string
  title: string
  description: string
  tone?: 'warning' | 'negative' | 'neutral'
  actions?: ReactNode
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="flex flex-col gap-4">
        <Badge tone={tone}>{eyebrow}</Badge>
        <h1 className="text-3xl font-bold text-text-primary">{title}</h1>
        <p className="text-sm text-text-muted">{description}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {actions ?? (
            <Link to={routes.home}>
              <Button>Return to Home</Button>
            </Link>
          )}
        </div>
      </Card>
    </div>
  )
}

export function ComingSoonPage() {
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <img
        src="/gth-logo.png"
        alt="Global Trade Hyperliquid"
        className="mb-6 h-24 w-auto"
      />
      <Badge tone="positive">Global Trade Hyperliquid (GTH)</Badge>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl">
        A New Investment Experience Is Coming
      </h1>
      <p className="mt-4 text-on-surface-variant">
        Global Trade Hyperliquid (GTH) is preparing a multi-asset real-money
        investment and trading platform with an optional demo environment.
      </p>
      <div className="mt-6 w-full rounded-lg border border-white/10 bg-panel/80 p-4 text-left text-xs text-text-muted">
        <p className="font-semibold text-on-surface">
          Official Company Information
        </p>
        <ul className="mt-2 space-y-1">
          <li>Company: Global Trade Hyperliquid (GTH)</li>
          <li>Website: www.globaltradehyperliquid.com</li>
          <li>Support: support@globaltradehyperliquid.com</li>
          <li>
            Location: Sandton, Johannesburg, South Africa · Fully remote
            operations
          </li>
        </ul>
      </div>
      {saved ? (
        <p className="mt-6 text-sm text-primary">
          Noted locally in this browser only. No address was transmitted to a
          server.
        </p>
      ) : (
        <form
          className="mt-6 flex w-full flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            if (email.includes('@')) {
              setSaved(true)
            }
          }}
        >
          <label className="sr-only" htmlFor="waitlist-email">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="flex-1 rounded-md border border-white/12 bg-panel px-3 py-3 text-on-surface"
          />
          <Button type="submit">Keep locally</Button>
        </form>
      )}
    </div>
  )
}

export function SessionExpiredPage() {
  return (
    <SystemNotice
      eyebrow="Session expired"
      title="Your session has timed out"
      description="For your security, please sign in again to continue."
      actions={
        <Link to={routes.login}>
          <Button>Sign in again</Button>
        </Link>
      }
    />
  )
}

export function AccountSuspendedPage() {
  return (
    <SystemNotice
      eyebrow="Account status"
      tone="negative"
      title="Account suspended"
      description="Access to trading and funding is paused. Contact support@globaltradehyperliquid.com for compliance review."
    />
  )
}

export function AccessDeniedPage() {
  return (
    <SystemNotice
      eyebrow="403 · Access denied"
      tone="negative"
      title="You do not have permission to view this screen"
      description="Please return to your authorised workspace or sign in with an appropriate account."
    />
  )
}

export function MaintenancePage() {
  return (
    <SystemNotice
      eyebrow="Scheduled maintenance"
      title="Platform maintenance in progress"
      description="Services are temporarily unavailable while scheduled updates are applied. No orders or transfers are processed during maintenance."
    />
  )
}

export function UnavailablePage() {
  return (
    <SystemNotice
      eyebrow="500 · Service unavailable"
      tone="negative"
      title="Internal service fault"
      description="An unexpected fault interrupted this request. No financial transaction was executed."
    />
  )
}

export function NotFoundPage() {
  return (
    <SystemNotice
      eyebrow="404 · Not found"
      tone="neutral"
      title="Page not found"
      description="The requested address does not match an active route on Global Trade Hyperliquid."
    />
  )
}

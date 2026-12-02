import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { FictionalAreaChart } from '../components/ui/FictionalAreaChart'
import { Badge } from '../components/ui/Badge'
import { routes } from '../config/routes'
import { appEnvironment } from '../config/env'
import { accountService } from '../services/accountService'
import { marketDataService } from '../services/marketDataService'
import { platformStatusService } from '../services/platformStatusService'
import { formatSignedPercent } from '../utils/format'
import type { AccountMode, MarketQuote } from '../types/domain'

export function HomePage() {
  const [quotes, setQuotes] = useState<MarketQuote[]>([])

  useEffect(() => {
    let active = true
    void marketDataService.listQuotes().then((next) => {
      if (active) {
        setQuotes(next)
      }
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="flex flex-col gap-10">
      <section className="relative overflow-hidden rounded-xl border border-primary/20 bg-panel/80 p-6 md:p-10">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <Badge tone="positive">Foundation · {appEnvironment.appName}</Badge>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-text-primary md:text-5xl md:leading-[56px]">
          Institutional markets, with a separate demo account.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-text-muted">
          This is the application shell for Global Trade Hyperliquid. Approved
          screens are routed and styled with the Obsidian Liquidity system. Full
          page content waits for owner approval.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            to={routes.register}
            className="inline-flex rounded-md bg-primary-container px-5 py-3 font-label text-sm font-bold text-on-primary-container shadow-glow"
          >
            Open a placeholder account
          </Link>
          <Link
            to={routes.markets}
            className="inline-flex rounded-md border border-white/10 bg-panel-raised px-5 py-3 font-label text-sm text-text-primary"
          >
            View fictional markets
          </Link>
        </div>
      </section>
      <section
        aria-label="Fictional quotes"
        className="grid gap-4 md:grid-cols-3"
      >
        {quotes.map((quote) => (
          <article key={quote.symbol} className="glass-panel p-4">
            <p className="label-micro text-text-muted">
              {quote.assetClass} · fictional
            </p>
            <h2 className="mt-2 font-semibold">{quote.symbol}</h2>
            <p className="tabular-figures mt-2 text-xl text-text-primary">
              {quote.priceLabel}
            </p>
            <p
              className={
                quote.changePercent >= 0
                  ? 'text-primary-container'
                  : 'text-negative'
              }
            >
              {formatSignedPercent(quote.changePercent)}
            </p>
          </article>
        ))}
      </section>
    </div>
  )
}

export function ComingSoonPage() {
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <img src="/gth-logo.png" alt="" className="mb-6 h-24 w-auto" />
      <p className="label-micro text-primary">Coming soon · pre-launch mode</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl">
        A new investment experience is being prepared.
      </h1>
      <p className="mt-4 text-on-surface-variant">
        Set <span className="tabular-figures">VITE_COMING_SOON=true</span> to
        send public marketing routes here. The address below stays in this
        browser only.
      </p>
      {saved ? (
        <p className="mt-6 text-primary">
          Noted locally. Nothing was sent to a server.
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
            Email
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="flex-1 rounded-md border border-white/12 bg-panel px-3 py-3"
          />
          <button
            type="submit"
            className="rounded-md bg-primary-container px-4 py-3 font-semibold text-on-primary-container"
          >
            Keep locally
          </button>
        </form>
      )}
    </div>
  )
}

export function CustomerOverviewPage() {
  const { accountMode } = useOutletContext<{ accountMode: AccountMode }>()
  const [balance, setBalance] = useState('Loading fictional snapshot…')

  useEffect(() => {
    let active = true
    void accountService.getSnapshot(accountMode).then((snapshot) => {
      if (active) {
        setBalance(
          `${snapshot.mode.toUpperCase()} · ${snapshot.displayBalanceLabel} · ${snapshot.holderName}`,
        )
      }
    })
    return () => {
      active = false
    }
  }, [accountMode])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-primary">Customer overview</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Fictional portfolio snapshot
        </h1>
        <p className="mt-2 text-text-muted">{balance}</p>
      </div>
      <section className="glass-panel p-4">
        <p className="mb-4 label-micro text-text-muted">
          Illustrative series · not a live feed
        </p>
        <FictionalAreaChart />
      </section>
    </div>
  )
}

export function StatusListPage({ title }: { title: string }) {
  const items = platformStatusService.describeIntegrations()
  return (
    <div>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <ul className="mt-6 grid gap-4">
        {items.map((item) => (
          <li key={item.name} className="glass-panel p-4">
            <p className="font-semibold">{item.name}</p>
            <p className="text-sm text-text-muted">{item.note}</p>
            <p className="mt-2 label-micro">
              {item.configured ? 'Base URL present' : 'Not configured'}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

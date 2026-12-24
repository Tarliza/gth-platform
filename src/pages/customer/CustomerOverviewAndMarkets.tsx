import { SelectField } from '../../components/ui/SelectField'
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { Dialog } from '../../components/ui/Dialog'
import { EmptyState, ErrorState } from '../../components/ui/FeedbackStates'
import { MarketAnalysisChart } from '../../components/ui/MarketAnalysisChart'
import { MarketPriceChart } from '../../components/ui/MarketPriceChart'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import type { CustomerOutletContext } from '../../layouts/CustomerLayout'
import { demoPositions, demoTransactions } from '../../mock/accounts'
import {
  simulatedCandleDisclosure,
  simulatedMarketCandles,
} from '../../mock/marketCandles'
import { accountService } from '../../services/accountService'
import { marketDataService } from '../../services/marketDataService'
import {
  getMyAvailableBalance,
  listMyLedgerEntries,
  type LedgerEntry,
} from '../../services/transferService'
import { assetCategoryColors } from '../../utils/assetColors'
import type {
  AccountSnapshot,
  MarketQuote,
  TransactionRecord,
} from '../../types/domain'
import { formatSignedPercent } from '../../utils/format'

const EMPTY_QUOTES: MarketQuote[] = []

function formatZar(value: number) {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
  }).format(value)
}

function ledgerEntryLabel(entryType: string) {
  const labels: Record<string, string> = {
    deposit_credit: 'Deposit credited',
    withdrawal_reserved: 'Withdrawal reserved',
    withdrawal_finalized: 'Withdrawal paid',
    withdrawal_released: 'Withdrawal returned',
  }
  return labels[entryType] ?? entryType.replaceAll('_', ' ')
}

const categoryFilters = [
  'All',
  'Stocks',
  'Cryptocurrency',
  'Real estate',
  'Forex',
  'Indices',
  'Commodities',
] as const

export function CustomerOverviewPage() {
  const {
    accountMode,
    paths,
    simulation,
    preferredCurrency,
    setPreferredCurrency,
  } = useOutletContext<CustomerOutletContext>()
  const currency = preferredCurrency
  const otherCurrency = currency === 'ZAR' ? 'USD' : 'ZAR'
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null)
  const [loadedQuotes, setQuotes] = useState<MarketQuote[]>([])
  const [liveBalance, setLiveBalance] = useState<number | null>(null)
  const [liveLedger, setLiveLedger] = useState<LedgerEntry[]>([])
  const [liveAccountLoading, setLiveAccountLoading] = useState(false)
  const [liveAccountError, setLiveAccountError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const quotes = accountMode === 'demo' ? loadedQuotes : []

  useEffect(() => {
    let active = true
    if (accountMode === 'demo') {
      void accountService.getSnapshot('demo').then((next) => {
        if (active) setSnapshot(next)
      })
      void marketDataService.listQuotes().then((next) => {
        if (active) setQuotes(next.slice(0, 4))
      })
    } else {
      queueMicrotask(() => {
        if (!active) return
        setLiveBalance(null)
        setLiveLedger([])
        setLiveAccountLoading(true)
        setLiveAccountError('')
      })
      void Promise.all([getMyAvailableBalance(), listMyLedgerEntries(5)])
        .then(([balance, entries]) => {
          if (!active) return
          setLiveBalance(balance)
          setLiveLedger(entries)
        })
        .catch((cause: unknown) => {
          if (!active) return
          setLiveAccountError(
            cause instanceof Error
              ? cause.message
              : 'Live account data could not be loaded.',
          )
        })
        .finally(() => {
          if (active) setLiveAccountLoading(false)
        })
    }
    return () => {
      active = false
    }
  }, [accountMode, reloadKey])

  const txColumns: Column<TransactionRecord>[] = [
    { key: 'date', header: 'Date', render: (row) => row.date },
    { key: 'type', header: 'Type', render: (row) => row.type },
    {
      key: 'asset',
      header: 'Asset / Method',
      render: (row) => row.assetOrMethod,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => row.amountLabel,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone="neutral">{row.status}</Badge>,
    },
  ]

  const ledgerColumns: Column<LedgerEntry>[] = [
    {
      key: 'created_at',
      header: 'Date & time',
      render: (row) => new Date(row.created_at).toLocaleString('en-ZA'),
    },
    {
      key: 'entry_type',
      header: 'Activity',
      render: (row) => ledgerEntryLabel(row.entry_type),
    },
    {
      key: 'amount_zar',
      header: 'Amount',
      align: 'right',
      render: (row) => formatZar(row.amount_zar),
    },
    {
      key: 'balance_delta_zar',
      header: 'Balance change',
      align: 'right',
      render: (row) =>
        `${row.balance_delta_zar > 0 ? '+' : ''}${formatZar(row.balance_delta_zar)}`,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className={`label-micro ${accountMode === 'demo' ? 'text-primary' : 'text-warning'}`}
          >
            {accountMode === 'demo'
              ? 'Demo station · simulated balance'
              : 'Live account · cash balance from ledger'}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Account overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {snapshot?.balanceSource === 'demo' ? (
            <Badge tone="warning">DEMO · SIMULATED FUNDS</Badge>
          ) : null}
          <Link to={paths.trade}>
            <Button>
              Trade Desk <ArrowUpRight size={16} />
            </Button>
          </Link>
          <Link to={paths.transfers}>
            <Button variant="secondary">
              <Wallet size={16} /> Funding
            </Button>
          </Link>
          {!simulation && (
            <Link to={paths.security}>
              <Button variant="secondary">
                <ShieldCheck size={16} /> Profile &amp; Security
              </Button>
            </Link>
          )}
        </div>
      </div>

      {simulation && (
        <div className="w-fit">
          <SelectField
            label="Balance display currency"
            value={currency}
            onChange={(event) =>
              setPreferredCurrency(event.target.value === 'USD' ? 'USD' : 'ZAR')
            }
            options={[
              { value: 'ZAR', label: 'ZAR' },
              { value: 'USD', label: 'USD' },
            ]}
          />
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="gth-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-t-2 border-t-primary">
          <p className="label-micro text-text-muted">
            {accountMode === 'demo'
              ? `${currency} Balance (DEMO)`
              : 'Available cash balance (ZAR)'}
          </p>
          <p className="tabular-figures mt-2 text-2xl font-bold text-text-primary">
            {accountMode === 'demo'
              ? ((currency === 'ZAR'
                  ? snapshot?.zarBalanceLabel
                  : snapshot?.usdBalanceLabel) ?? 'Loading…')
              : liveAccountError
                ? 'Unavailable'
                : liveAccountLoading
                  ? 'Loading…'
                  : liveBalance === null
                    ? '—'
                    : formatZar(liveBalance)}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            {accountMode === 'demo'
              ? 'Simulated practice funds'
              : liveAccountError
                ? 'Live balance could not be loaded.'
                : 'Available balance from the GTH cash ledger'}
          </p>
        </Card>
        <Card className="border-t-2 border-t-secondary">
          <p className="label-micro text-text-muted">
            {accountMode === 'demo'
              ? `${otherCurrency} Balance (DEMO)`
              : 'USD equivalent'}
          </p>
          <p className="tabular-figures mt-2 text-2xl font-bold text-text-primary">
            {accountMode === 'demo'
              ? ((otherCurrency === 'USD'
                  ? snapshot?.usdBalanceLabel
                  : snapshot?.zarBalanceLabel) ?? 'Loading…')
              : 'Unavailable'}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            {accountMode === 'demo'
              ? 'Simulated balance equivalent'
              : 'No verified FX conversion source is connected.'}
          </p>
        </Card>
        <Card className="border-t-2 border-t-tertiary">
          <p className="label-micro text-text-muted">Portfolio Holdings</p>
          <p className="tabular-figures mt-2 text-2xl font-bold text-text-primary">
            {accountMode === 'demo'
              ? `${demoPositions.length} Demo Positions`
              : 'Unavailable'}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            {accountMode === 'demo'
              ? 'Strictly isolated from Live accounts'
              : 'Live holdings are not connected to a broker feed.'}
          </p>
        </Card>
        <Card className="border-t-2 border-t-brand-emerald">
          <p className="label-micro text-text-muted">Market Data</p>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {accountMode === 'demo' ? 'Demo Fixtures' : 'Live feed pending'}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            {accountMode === 'demo'
              ? 'Simulated quotes for learning'
              : 'Licensed market feed pending'}
          </p>
        </Card>
      </div>

      {/* Trajectory + Market Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          {accountMode === 'demo' ? (
            <MarketPriceChart
              title="Demo Portfolio Trajectory (Simulated)"
              series={
                quotes[0]?.series ?? [
                  { label: 'Mon', value: 100 },
                  { label: 'Sun', value: 105 },
                ]
              }
              accentColor="var(--color-electric-blue)"
            />
          ) : (
            <EmptyState
              title="Market trajectory"
              description="Live trajectory will populate when the client market-data feed is activated."
            />
          )}
        </Card>
        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">
              {accountMode === 'demo'
                ? 'Demo Market Fixtures'
                : 'Live Market Feed'}
            </h2>
            <Link
              to={paths.markets}
              className="text-xs font-semibold text-primary"
            >
              Discover →
            </Link>
          </div>
          {accountMode === 'demo' ? (
            <div className="flex flex-col gap-2">
              {quotes.map((q) => (
                <div
                  key={q.symbol}
                  className="flex items-center justify-between rounded-md border border-white/6 bg-panel-raised px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      {q.symbol}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: assetCategoryColors[q.assetClass] }}
                    >
                      {q.assetClass} · Demo
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-figures text-sm font-semibold">
                      {q.priceLabel}
                    </p>
                    <p
                      className={`tabular-figures text-xs ${
                        q.changePercent >= 0 ? 'text-positive' : 'text-negative'
                      }`}
                    >
                      {formatSignedPercent(q.changePercent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Live market feed pending"
              description="Switch to Demo mode to explore simulated market fixtures, or await licensed live market data."
            />
          )}
        </Card>
      </div>

      {/* Recent Activity */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-text-primary">
            {accountMode === 'demo'
              ? 'Recent Activity'
              : 'Recent Cash Activity'}
          </h2>
          <Link
            to={paths.history}
            className="text-xs font-semibold text-primary"
          >
            View cash history →
          </Link>
        </div>
        {accountMode === 'demo' ? (
          <DataTable
            columns={txColumns}
            rows={demoTransactions}
            getKey={(r) => r.id}
          />
        ) : liveAccountError ? (
          <ErrorState
            title="Live cash activity unavailable"
            description={liveAccountError}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : liveAccountLoading ? (
          <EmptyState
            title="Loading cash ledger"
            description="Fetching posted cash activity from your account."
          />
        ) : liveLedger.length > 0 ? (
          <DataTable
            columns={ledgerColumns}
            rows={liveLedger}
            getKey={(row) => row.id}
          />
        ) : (
          <EmptyState
            title="No posted cash activity yet"
            description="Approved deposits and finalized cash movements will appear here when they are recorded in the ledger."
          />
        )}
      </section>
    </div>
  )
}

export function CustomerMarketsPage() {
  const { accountMode, demoWatchlist, setDemoWatchlist, paths } =
    useOutletContext<CustomerOutletContext>()
  const [loadedQuotes, setQuotes] = useState<MarketQuote[]>([])
  const quotes = accountMode === 'demo' ? loadedQuotes : EMPTY_QUOTES
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [detailQuote, setDetailQuote] = useState<MarketQuote | null>(null)

  useEffect(() => {
    let active = true
    if (accountMode === 'demo') {
      void marketDataService.listQuotes().then((next) => {
        if (active) setQuotes(next)
      })
    }
    return () => {
      active = false
    }
  }, [accountMode])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return quotes.filter((item) => {
      const catOk = category === 'All' || item.assetClass === category
      const textOk =
        !q ||
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.assetClass.toLowerCase().includes(q)
      return catOk && textOk
    })
  }, [quotes, query, category])

  function toggleWatch(symbol: string) {
    setDemoWatchlist((prev) =>
      prev.includes(symbol)
        ? prev.filter((item) => item !== symbol)
        : [...prev, symbol],
    )
  }

  if (accountMode === 'live') {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="label-micro text-warning">
            Live markets · disconnected
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Markets &amp; Discovery
          </h1>
        </div>
        <EmptyState
          title="Live market feed pending"
          description="Live market prices and charts require a licensed market-data feed. Switch to Demo mode in the top bar to explore simulated practice instruments."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-primary">
          Demo markets · simulated fixtures
        </p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Discover Instruments (Demo)
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Simulated market quotes isolated to Demo mode. Select an instrument to
          inspect its chart.
        </p>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Filter by symbol, name, or asset class…"
        categories={categoryFilters}
        activeCategory={category}
        onCategoryChange={setCategory}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => {
          const saved = demoWatchlist.includes(item.symbol)
          return (
            <Card
              key={item.symbol}
              interactive
              className="flex flex-col justify-between gap-4 border-t-2"
              style={{
                borderTopColor: assetCategoryColors[item.assetClass],
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="neutral">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      aria-hidden="true"
                      style={{
                        background: assetCategoryColors[item.assetClass],
                      }}
                    />
                    {item.assetClass}
                  </Badge>
                  <button
                    type="button"
                    aria-label={
                      saved
                        ? `Remove ${item.symbol} from watchlist`
                        : `Add ${item.symbol} to watchlist`
                    }
                    onClick={() => toggleWatch(item.symbol)}
                    className="gth-button inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-on-surface-variant hover:text-primary"
                  >
                    {saved ? (
                      <BookmarkCheck size={18} className="text-primary" />
                    ) : (
                      <Bookmark size={18} />
                    )}
                  </button>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-text-primary">
                  {item.symbol} · {item.name}
                </h2>
                <p className="mt-1 text-xs text-text-muted">{item.summary}</p>
              </div>
              <div className="flex items-center justify-between border-t border-white/8 pt-2">
                <div>
                  <p className="tabular-figures text-lg font-semibold">
                    {item.priceLabel}
                  </p>
                  <p
                    className={`tabular-figures text-xs ${
                      item.changePercent >= 0
                        ? 'text-positive'
                        : 'text-negative'
                    }`}
                  >
                    {formatSignedPercent(item.changePercent)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setDetailQuote(item)}
                  >
                    Details
                  </Button>
                  <Link
                    to={`${paths.trade}?symbol=${encodeURIComponent(item.symbol)}`}
                  >
                    <Button>Trade</Button>
                  </Link>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Dialog
        open={detailQuote !== null}
        onClose={() => setDetailQuote(null)}
        title={
          detailQuote
            ? `${detailQuote.symbol} — ${detailQuote.name}`
            : 'Instrument'
        }
        description={
          detailQuote
            ? `${detailQuote.assetClass} · Demo simulated fixture`
            : undefined
        }
      >
        {detailQuote ? (
          <div className="flex flex-col gap-4">
            <MarketAnalysisChart
              title={detailQuote.symbol}
              candles={simulatedMarketCandles[detailQuote.symbol] ?? []}
              currency={detailQuote.currency}
              dataLabel={simulatedCandleDisclosure}
            />
            <p className="text-sm text-text-muted">{detailQuote.summary}</p>
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}

export function WatchlistPage() {
  const { accountMode, demoWatchlist, setDemoWatchlist, paths } =
    useOutletContext<CustomerOutletContext>()
  const [loadedQuotes, setQuotes] = useState<MarketQuote[]>([])
  const quotes = accountMode === 'demo' ? loadedQuotes : []

  useEffect(() => {
    let active = true
    if (accountMode === 'demo') {
      void marketDataService.listQuotes().then((next) => {
        if (active) setQuotes(next)
      })
    }
    return () => {
      active = false
    }
  }, [accountMode])

  if (accountMode === 'live') {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="label-micro text-warning">Live watchlist</p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Investment Watchlist
          </h1>
        </div>
        <EmptyState
          title="No saved instruments yet"
          description="Saved live instruments will appear here when added."
        />
      </div>
    )
  }

  const watched = quotes.filter((q) => demoWatchlist.includes(q.symbol))
  const available = quotes.filter((q) => !demoWatchlist.includes(q.symbol))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-primary">Demo watchlist · simulated</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Investment Watchlist
        </h1>
      </div>

      {watched.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {watched.map((item) => (
            <Card
              key={item.symbol}
              className="flex flex-col justify-between gap-4 border-t-2"
              style={{
                borderTopColor: assetCategoryColors[item.assetClass],
              }}
            >
              <div>
                <Badge tone="neutral">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    aria-hidden="true"
                    style={{ background: assetCategoryColors[item.assetClass] }}
                  />
                  {item.assetClass}
                </Badge>
                <h2 className="mt-2 text-lg font-semibold">{item.symbol}</h2>
                <p className="text-xs text-text-muted">{item.name}</p>
                <p className="tabular-figures mt-3 text-xl font-bold">
                  {item.priceLabel}
                </p>
              </div>
              <div className="flex justify-between gap-2">
                <Link
                  to={`${paths.trade}?symbol=${encodeURIComponent(item.symbol)}`}
                >
                  <Button>Trade Preview</Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setDemoWatchlist((prev) =>
                      prev.filter((s) => s !== item.symbol),
                    )
                  }
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Demo watchlist is empty"
          description="Add instruments below to monitor simulated demo fixtures."
        />
      )}

      {available.length > 0 ? (
        <Card>
          <h2 className="text-base font-semibold text-text-primary">
            Add to demo watchlist
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {available.map((item) => (
              <Button
                key={item.symbol}
                variant="secondary"
                onClick={() =>
                  setDemoWatchlist((prev) => [...prev, item.symbol])
                }
              >
                + {item.symbol}
              </Button>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  )
}

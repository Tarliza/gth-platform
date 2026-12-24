import { useEffect, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { ConfirmDialog } from '../../components/ui/Dialog'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { MarketAnalysisChart } from '../../components/ui/MarketAnalysisChart'
import { MarketPriceChart } from '../../components/ui/MarketPriceChart'
import { SelectField } from '../../components/ui/SelectField'
import { Tabs } from '../../components/ui/Tabs'
import { TextField } from '../../components/ui/TextField'
import { useToast } from '../../components/ui/useToast'
import { appEnvironment } from '../../config/env'
import { depositRails } from '../../config/funding'
import type { CustomerOutletContext } from '../../layouts/CustomerLayout'
import { useSession } from '../../hooks/useSession'
import { assetCategoryColors } from '../../utils/assetColors'
import {
  demoPositions,
  demoTransactions,
  simulatedSupportTickets,
} from '../../mock/accounts'
import {
  simulatedCandleDisclosure,
  simulatedMarketCandles,
} from '../../mock/marketCandles'
import { marketDataService } from '../../services/marketDataService'
import { tradingService } from '../../services/tradingService'
import { createWithdrawalCallbackRequest } from '../../services/withdrawalCallbackService'
import {
  createDepositRequest,
  createWithdrawalRequest,
  getBankDetails,
  getMyAvailableBalance,
  listMyTransferRequests,
  newDepositReference,
  uploadPop,
  type BankDetails,
  type TransferRequest,
} from '../../services/transferService'
import {
  readCustomerAccount,
  updateCustomerProfile,
  updateCustomerPreferences,
} from '../../services/customerAccountService'
import { updateDevDisplayName } from '../../services/authService'
import { createSupportTicket } from '../../services/supportTicketService'
import type {
  AccountMode,
  MarketQuote,
  OrderType,
  PortfolioPosition,
  SupportTicket,
  TransactionRecord,
} from '../../types/domain'
import { formatSignedPercent } from '../../utils/format'

export function TradePage() {
  const { accountMode, simulation } = useOutletContext<CustomerOutletContext>()
  const [searchParams] = useSearchParams()
  const { pushToast } = useToast()

  const [loadedQuotes, setQuotes] = useState<MarketQuote[]>([])
  const quotes = accountMode === 'demo' ? loadedQuotes : []
  const [selectedSymbol, setSymbol] = useState<string>()
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<OrderType>('market')
  const [quantity, setQuantity] = useState('1')
  const [limitPrice, setLimitPrice] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submissionNote, setSubmissionNote] = useState<string | null>(null)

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

  const requestedSymbol =
    selectedSymbol ?? searchParams.get('symbol') ?? 'BTC/USD'
  const selectedQuote =
    quotes.find((quote) => quote.symbol === requestedSymbol) ?? quotes[0]
  const symbol = selectedQuote?.symbol ?? requestedSymbol
  const parsedQty = Number(quantity)
  const validQty = Number.isFinite(parsedQty) && parsedQty > 0
  const parsedPrice = Number(limitPrice)
  const validPrice =
    orderType === 'market' || (Number.isFinite(parsedPrice) && parsedPrice > 0)
  const notionalPrice =
    simulation && orderType !== 'market'
      ? parsedPrice
      : selectedQuote?.numericPrice
  const notional = (notionalPrice ?? 0) * parsedQty
  const validSimulation = Boolean(
    selectedQuote &&
    validQty &&
    validPrice &&
    Number.isFinite(notional) &&
    notional > 0,
  )
  const estimatedNotional =
    selectedQuote && validQty && (!simulation || validSimulation)
      ? notional.toFixed(2)
      : '0.00'

  async function handleConfirmOrder() {
    if (simulation) {
      if (!selectedQuote || !validSimulation) return
      simulation.addOrder({
        asset: symbol,
        category: selectedQuote.assetClass,
        side: side === 'buy' ? 'Buy' : 'Sell',
        orderType,
        quantity: parsedQty,
        quantityUnit: 'units',
      })
      setSubmissionNote(
        'Simulated order recorded in History. Sample balances and holdings are unchanged.',
      )
      pushToast({ tone: 'success', title: 'Simulated order recorded' })
      return
    }
    const result = await tradingService.submitOrder({
      symbol,
      side,
      orderType,
      quantity: validQty ? parsedQty : 0,
      limitPrice: limitPrice ? Number(limitPrice) : undefined,
      mode: accountMode,
    })
    setSubmissionNote(result.reason)
    pushToast({
      tone: 'warning',
      title: 'Live order not submitted',
      message: result.reason,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-primary">
            Order ticket preview · {accountMode.toUpperCase()}
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Trade Interface
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          {accountMode === 'demo' && selectedQuote ? (
            <MarketAnalysisChart
              title={`${selectedQuote.symbol} · ${selectedQuote.name} (Demo)`}
              candles={simulatedMarketCandles[selectedQuote.symbol] ?? []}
              currency={selectedQuote.currency}
              dataLabel={simulatedCandleDisclosure}
            />
          ) : (
            <EmptyState
              title="Live market feed pending"
              description="Live market charts and orderbook feeds are not yet available in the GTH platform. Switch to Demo mode to inspect simulated fixtures."
            />
          )}
          <div className="mt-6 border-t border-white/8 pt-4 text-xs text-text-muted">
            {simulation
              ? 'Order previews are recorded in this visit’s demo history.'
              : 'Live orders are not submitted from this interface. Demo orders are recorded as simulated history.'}
          </div>
        </Card>

        <Card className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <Tabs
            tabs={[
              { id: 'buy', label: 'Buy' },
              { id: 'sell', label: 'Sell' },
            ]}
            activeTab={side}
            onChange={(id) => setSide(id as 'buy' | 'sell')}
            label="Order side"
          />

          <SelectField
            label="Instrument"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            options={quotes.map((q) => ({
              value: q.symbol,
              label: `${q.symbol} — ${q.name}`,
            }))}
          />

          <SelectField
            label="Order type"
            value={orderType}
            onChange={(e) => setOrderType(e.target.value as OrderType)}
            options={[
              { value: 'market', label: 'Market order' },
              { value: 'limit', label: 'Limit order' },
              { value: 'stop', label: 'Stop order' },
            ]}
          />

          <TextField
            label="Quantity"
            type="number"
            min="0.01"
            step="0.01"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            error={!validQty ? 'Enter a positive quantity.' : undefined}
          />

          {orderType !== 'market' ? (
            <TextField
              label={
                orderType === 'limit' ? 'Limit price' : 'Stop trigger price'
              }
              type="number"
              min="0.01"
              step="0.01"
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              placeholder={
                selectedQuote ? String(selectedQuote.numericPrice) : '0.00'
              }
            />
          ) : null}

          <div className="rounded-md border border-white/8 bg-panel-raised p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-text-muted">Account context</span>
              <span className="font-semibold uppercase text-on-surface">
                {accountMode}
              </span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-text-muted">Illustrative notional</span>
              <span className="tabular-figures font-semibold text-on-surface">
                {selectedQuote?.currency ?? 'USD'} {estimatedNotional}
              </span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-text-muted">Estimated platform fee</span>
              <span className="text-text-muted">
                Not calculated for this preview
              </span>
            </div>
          </div>

          <Button
            variant={side === 'buy' ? 'primary' : 'destructive'}
            disabled={simulation ? !validSimulation : true}
            onClick={() => setConfirmOpen(true)}
          >
            {simulation
              ? `Review ${side.toUpperCase()} Order`
              : 'Broker execution unavailable'}
          </Button>
          {!simulation ? (
            <p className="text-xs text-warning">
              Order placement remains disabled until a broker execution provider
              is configured and verified.
            </p>
          ) : null}

          {submissionNote ? (
            <p className="rounded-md border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
              {submissionNote}
            </p>
          ) : null}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleConfirmOrder()}
        title={simulation ? 'Review Simulated Order' : 'Review Live Order'}
        message={
          simulation
            ? `Record a simulated ${orderType} order to ${side} ${quantity} units of ${symbol}?`
            : `Reviewing ${side.toUpperCase()} ${quantity} ${symbol} (${orderType}) in ${accountMode.toUpperCase()} context. Live orders are not submitted from this interface.`
        }
        confirmLabel={simulation ? 'Record Simulated Order' : 'Review Order'}
      />
    </div>
  )
}

export function PortfolioPage() {
  const { accountMode } = useOutletContext<{ accountMode: AccountMode }>()

  const positionColumns: Column<PortfolioPosition>[] = [
    {
      key: 'symbol',
      header: 'Asset',
      render: (r) => `${r.symbol} · ${r.name}`,
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => (
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            aria-hidden="true"
            style={{ background: assetCategoryColors[r.category] }}
          />
          {r.category}
        </span>
      ),
    },
    { key: 'qty', header: 'Qty', align: 'right', render: (r) => r.quantity },
    {
      key: 'entry',
      header: 'Avg Entry',
      align: 'right',
      render: (r) => r.avgEntryLabel,
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      render: (r) => r.currentValueLabel,
    },
    {
      key: 'pnl',
      header: 'PnL (Simulated)',
      align: 'right',
      render: (r) => (
        <span className={r.pnlPercent >= 0 ? 'text-positive' : 'text-negative'}>
          {r.pnlLabel} ({formatSignedPercent(r.pnlPercent)})
        </span>
      ),
    },
  ]

  const txColumns: Column<TransactionRecord>[] = [
    { key: 'date', header: 'Date', render: (r) => r.date },
    { key: 'type', header: 'Type', render: (r) => r.type },
    { key: 'asset', header: 'Instrument', render: (r) => r.assetOrMethod },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => r.amountLabel,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge>{r.status}</Badge>,
    },
  ]

  if (accountMode === 'live') {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="label-micro text-warning">
            Live portfolio · unconnected
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Live Portfolio
          </h1>
        </div>
        <EmptyState
          title="Live holdings feed unavailable"
          description="No verified broker positions or valuations are connected. This screen does not assume that your live portfolio has zero holdings."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-primary">Demo portfolio · simulated</p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Holdings &amp; Allocation
          </h1>
        </div>
        <Badge tone="positive">Demo Mode Isolated</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <h2 className="text-lg font-semibold text-text-primary">
            Demo Asset Allocation
          </h2>
          <p className="text-xs text-text-muted">
            Simulated distribution across demo positions
          </p>
          <div
            className="mt-4 h-52 w-full"
            role="img"
            aria-label={`Simulated demo allocation chart. ${demoPositions.map((pos) => `${pos.symbol}, ${pos.category}, ${pos.allocationPercent}%`).join('; ')}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={demoPositions}
                  dataKey="allocationPercent"
                  nameKey="symbol"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="var(--color-surface-low)"
                  strokeWidth={2}
                >
                  {demoPositions.map((pos) => (
                    <Cell
                      key={pos.id}
                      fill={assetCategoryColors[pos.category]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-panel-raised)',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 8,
                    color: 'var(--color-cloud-white)',
                  }}
                  formatter={(value) => [`${value}%`, 'Allocation']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-col gap-1 text-xs">
            {demoPositions.map((pos) => (
              <div
                key={pos.id}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md bg-surface-mid/60 px-2 py-1.5"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    aria-hidden="true"
                    style={{ background: assetCategoryColors[pos.category] }}
                  />
                  <span className="font-semibold">{pos.symbol}</span>
                  <span className="text-text-muted">{pos.category}</span>
                </span>
                <span className="tabular-figures font-semibold">
                  {pos.allocationPercent}% allocation
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <MarketPriceChart
            title="Demo Performance Curve"
            series={[
              { label: 'Mon', value: 98500 },
              { label: 'Tue', value: 99200 },
              { label: 'Wed', value: 99800 },
              { label: 'Thu', value: 100400 },
              { label: 'Fri', value: 101100 },
              { label: 'Sat', value: 101900 },
              { label: 'Sun', value: 102450 },
            ]}
            accentColor="var(--color-electric-blue)"
          />
        </Card>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-text-primary">
          Demo Positions
        </h2>
        <DataTable
          columns={positionColumns}
          rows={demoPositions}
          getKey={(r) => r.id}
        />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-text-primary">
          Demo Investment History
        </h2>
        <DataTable
          columns={txColumns}
          rows={demoTransactions}
          getKey={(r) => r.id}
        />
      </section>
    </div>
  )
}

export function TransfersPage() {
  const { accountMode, simulation, preferredCurrency } =
    useOutletContext<CustomerOutletContext>()
  const { session } = useSession()
  const { pushToast } = useToast()
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit')
  const [bank, setBank] = useState<BankDetails | null>(null)
  const [requests, setRequests] = useState<TransferRequest[]>([])
  const [availableBalance, setAvailableBalance] = useState<number | null>(null)
  const [depositAmount, setDepositAmount] = useState('')
  const [reference, setReference] = useState('')
  const [depositNote, setDepositNote] = useState('')
  const [pop, setPop] = useState<File | null>(null)
  const [withdrawal, setWithdrawal] = useState({
    bankName: '',
    holder: '',
    number: '',
    branch: '',
    type: 'Current' as 'Current' | 'Savings',
    amount: '',
    note: '',
  })
  const [busy, setBusy] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const effectiveReference = reference.trim() || newDepositReference()

  useEffect(() => {
    if (simulation) return
    void Promise.all([
      getBankDetails(),
      listMyTransferRequests(),
      getMyAvailableBalance(),
    ])
      .then(([details, rows, balance]) => {
        setBank(details)
        setRequests(rows)
        setAvailableBalance(balance)
      })
      .catch((error: unknown) =>
        pushToast({
          tone: 'warning',
          title: 'Transfer records could not be loaded',
          message: error instanceof Error ? error.message : 'Try again later.',
        }),
      )
  }, [pushToast, simulation])

  const money = (value: number) =>
    new Intl.NumberFormat(preferredCurrency === 'ZAR' ? 'en-ZA' : 'en-US', {
      style: 'currency',
      currency: preferredCurrency,
    }).format(value)
  const validDeposit =
    Number(depositAmount) > 0 && Number.isFinite(Number(depositAmount))
  const validPop = Boolean(pop)
  const validWithdrawal =
    Number(withdrawal.amount) > 0 && Number.isFinite(Number(withdrawal.amount))
  const withinBalance =
    availableBalance === null || Number(withdrawal.amount) <= availableBalance
  const setWithdrawalField = (field: keyof typeof withdrawal, value: string) =>
    setWithdrawal((current) => ({ ...current, [field]: value }))
  const copy = (value: string) => {
    void navigator.clipboard.writeText(value)
    pushToast({ tone: 'success', title: 'Copied' })
  }

  async function submitDeposit() {
    if (!validDeposit || !validPop) return
    if (simulation) {
      pushToast({
        tone: 'warning',
        title: 'Demo funding is unavailable',
        message: 'Switch to Live to submit a real EFT deposit request.',
      })
      return
    }
    if (!session?.userId) return
    setBusy(true)
    try {
      const requestId = crypto.randomUUID()
      const popPath = pop
        ? await uploadPop(session.userId, pop, requestId)
        : null
      const result = await createDepositRequest({
        amount: Number(depositAmount),
        reference: effectiveReference,
        note: depositNote,
        popPath,
      })
      setRequests((current) => [result, ...current])
      setConfirmation(result.reference_code)
      setDepositAmount('')
      setDepositNote('')
      setPop(null)
      setReference('')
      pushToast({ tone: 'success', title: 'Deposit request submitted' })
    } catch (error: unknown) {
      pushToast({
        tone: 'warning',
        title: 'Deposit could not be submitted',
        message: error instanceof Error ? error.message : 'Try again later.',
      })
    } finally {
      setBusy(false)
    }
  }

  async function submitWithdrawal() {
    if (
      !validWithdrawal ||
      !withdrawal.bankName ||
      !withdrawal.holder ||
      !withdrawal.number ||
      !withdrawal.branch
    )
      return
    if (simulation) {
      pushToast({
        tone: 'warning',
        title: 'Demo funding is unavailable',
        message: 'Switch to Live to submit a real EFT withdrawal request.',
      })
      return
    }
    if (!session?.userId) return
    setBusy(true)
    try {
      const result = await createWithdrawalRequest({
        amount: Number(withdrawal.amount),
        bankName: withdrawal.bankName,
        accountHolder: withdrawal.holder,
        accountNumber: withdrawal.number,
        branchCode: withdrawal.branch,
        accountType: withdrawal.type,
        note: withdrawal.note,
      })
      setRequests((current) => [result, ...current])
      setConfirmation(result.reference_code)
      setWithdrawal((current) => ({ ...current, amount: '', note: '' }))
      pushToast({ tone: 'success', title: 'Withdrawal request submitted' })
    } catch (error: unknown) {
      pushToast({
        tone: 'warning',
        title: 'Withdrawal could not be submitted',
        message: error instanceof Error ? error.message : 'Try again later.',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-primary">
            Funding &amp; transfers · {accountMode.toUpperCase()}
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Deposits &amp; Withdrawals
          </h1>
        </div>
        <Badge tone="positive">Manual EFT · {preferredCurrency}</Badge>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <Tabs
            tabs={[
              { id: 'deposit', label: 'Deposit' },
              { id: 'withdraw', label: 'Withdraw' },
            ]}
            activeTab={tab}
            onChange={(id) => {
              setTab(id as 'deposit' | 'withdraw')
              setConfirmation('')
            }}
            label="Funding action"
          />
          {confirmation ? (
            <div className="rounded-lg border border-secondary/30 bg-secondary/10 p-4">
              <p className="label-micro text-secondary">Request received</p>
              <p className="mt-2 text-lg font-semibold text-text-primary">
                Reference {confirmation}
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Your request is pending review. Balance changes only happen
                after an administrator approves it.
              </p>
              <Button
                className="mt-4"
                variant="secondary"
                onClick={() => setConfirmation('')}
              >
                Create another request
              </Button>
            </div>
          ) : tab === 'deposit' ? (
            <>
              <Card className="border border-white/8 bg-panel-raised p-4">
                <p className="label-micro text-primary">Banking details</p>
                {bank ? (
                  <div className="mt-3 space-y-2 text-sm">
                    {[
                      ['Account holder', bank.account_holder, false],
                      ['Bank', bank.bank, false],
                      ['Account number', bank.account_number, true],
                      ['Account type', bank.account_type, false],
                      ['Branch code', bank.branch_code, true],
                    ].map(([label, value, canCopy]) => (
                      <div
                        key={label as string}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="text-text-muted">
                          {label as string}
                        </span>
                        <span className="flex items-center gap-2 text-right font-semibold text-text-primary">
                          {value as string}
                          {canCopy ? (
                            <button
                              type="button"
                              className="text-xs text-primary"
                              onClick={() => copy(value as string)}
                            >
                              Copy
                            </button>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-text-muted">
                    Banking details load when your account is connected.
                  </p>
                )}
                <p className="mt-3 text-xs text-warning">
                  Absa universal branch code: 632005. Use it if your bank
                  requires a 6-digit branch code.
                </p>
              </Card>
              <TextField
                label={`Amount (${preferredCurrency})`}
                type="number"
                min="0.01"
                step="0.01"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                error={
                  depositAmount && !validDeposit
                    ? 'Enter a positive amount.'
                    : undefined
                }
              />
              <TextField
                label="Reference used"
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
                hint="Leave blank to generate a valid GTH reference automatically."
                endAdornment={
                  <button
                    type="button"
                    className="text-xs text-primary"
                    onClick={() => copy(reference)}
                  >
                    Copy
                  </button>
                }
              />
              <label className="flex flex-col gap-1 text-left text-sm font-semibold text-on-surface">
                Proof of Payment (required)
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  className="mt-1 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm font-normal"
                  onChange={(e) => setPop(e.target.files?.[0] ?? null)}
                />
                {pop ? (
                  <span className="text-xs text-text-muted">
                    {pop.name} · {(pop.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                ) : (
                  <span className="text-xs font-normal text-text-muted">
                    PDF, JPG, or PNG · maximum 5MB
                  </span>
                )}
              </label>
              <label className="flex flex-col gap-1 text-left text-sm font-semibold text-on-surface">
                Note (optional)
                <textarea
                  className="min-h-20 rounded-md border border-white/12 bg-panel px-3 py-2 font-normal outline-none focus:border-primary-container"
                  value={depositNote}
                  onChange={(e) => setDepositNote(e.target.value)}
                  maxLength={2000}
                />
              </label>
              {simulation ? (
                <p className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                  Demo accounts cannot deposit or withdraw money. Switch to Live
                  to submit a real EFT request.
                </p>
              ) : null}
              <Button
                disabled={
                  Boolean(simulation) || busy || !validDeposit || !validPop
                }
                onClick={() => void submitDeposit()}
              >
                I Have Made Payment
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-text-muted">
                Enter the bank account where you want the EFT sent. Available
                balance:{' '}
                {availableBalance === null ? '—' : money(availableBalance)}. The
                requested amount is reserved while your request is pending.
              </p>
              <TextField
                label="Bank name"
                value={withdrawal.bankName}
                onChange={(e) => setWithdrawalField('bankName', e.target.value)}
              />
              <TextField
                label="Account holder name"
                value={withdrawal.holder}
                onChange={(e) => setWithdrawalField('holder', e.target.value)}
              />
              <TextField
                label="Account number"
                value={withdrawal.number}
                onChange={(e) => setWithdrawalField('number', e.target.value)}
              />
              <TextField
                label="Branch code"
                value={withdrawal.branch}
                onChange={(e) => setWithdrawalField('branch', e.target.value)}
              />
              <SelectField
                label="Account type"
                value={withdrawal.type}
                onChange={(e) => setWithdrawalField('type', e.target.value)}
                options={[
                  { value: 'Current', label: 'Current Account' },
                  { value: 'Savings', label: 'Savings Account' },
                ]}
              />
              <TextField
                label={`Requested amount (${preferredCurrency})`}
                type="number"
                min="0.01"
                step="0.01"
                value={withdrawal.amount}
                onChange={(e) => setWithdrawalField('amount', e.target.value)}
                error={
                  withdrawal.amount && !validWithdrawal
                    ? 'Enter a positive amount.'
                    : withdrawal.amount && !withinBalance
                      ? 'Amount exceeds available balance.'
                      : undefined
                }
              />
              <label className="flex flex-col gap-1 text-left text-sm font-semibold text-on-surface">
                Note (optional)
                <textarea
                  className="min-h-20 rounded-md border border-white/12 bg-panel px-3 py-2 font-normal outline-none focus:border-primary-container"
                  value={withdrawal.note}
                  onChange={(e) => setWithdrawalField('note', e.target.value)}
                  maxLength={2000}
                />
              </label>
              {simulation ? (
                <p className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                  Demo accounts cannot deposit or withdraw money. Switch to Live
                  to submit a real EFT request.
                </p>
              ) : null}
              <Button
                disabled={
                  Boolean(simulation) ||
                  busy ||
                  !validWithdrawal ||
                  !withinBalance ||
                  !withdrawal.bankName ||
                  !withdrawal.holder ||
                  !withdrawal.number ||
                  !withdrawal.branch
                }
                onClick={() => void submitWithdrawal()}
              >
                Request Withdrawal
              </Button>
            </>
          )}
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          <h2 className="text-xl font-semibold text-text-primary">
            {accountMode === 'demo'
              ? 'Demo Ledger (Simulated)'
              : 'EFT Request History'}
          </h2>
          {accountMode === 'demo' ? (
            <EmptyState
              title="No transfer requests yet"
              description="Manual EFT requests submitted in this workspace will appear here."
            />
          ) : requests.length === 0 ? (
            <EmptyState
              title="No transfer requests yet"
              description="Your submitted EFT deposits and withdrawals will appear here."
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-white/8">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-panel-raised text-xs uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-t border-white/8">
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(request.created_at).toLocaleDateString(
                          'en-ZA',
                        )}
                      </td>
                      <td className="px-4 py-3">{request.transfer_type}</td>
                      <td className="px-4 py-3 font-semibold">
                        {request.reference_code}
                        {request.rejection_reason ? (
                          <p className="text-xs text-negative">
                            {request.rejection_reason}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right tabular-figures">
                        {money(request.amount_zar)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={
                            request.status === 'APPROVED'
                              ? 'positive'
                              : request.status === 'REJECTED'
                                ? 'negative'
                                : 'warning'
                          }
                        >
                          {request.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function LegacyTransfersPage() {
  const { accountMode, simulation } = useOutletContext<CustomerOutletContext>()
  const { session } = useSession()
  const { pushToast } = useToast()
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit')
  const [method, setMethod] = useState('eft-zar')
  const [callbackAmount, setCallbackAmount] = useState('')
  const [callbackNote, setCallbackNote] = useState('')
  const [callbackConfirmed, setCallbackConfirmed] = useState(false)
  const [callbackSubmitting, setCallbackSubmitting] = useState(false)
  const [callbackSubmitted, setCallbackSubmitted] = useState(false)

  const authenticatedEmail =
    session && 'email' in session ? (session.email ?? '') : ''
  const callbackName = session?.displayName ?? ''

  const transferRows: TransactionRecord[] = (simulation?.transfers ?? []).map(
    (record) => ({
      id: record.reference,
      date: record.dateTime.slice(0, 10),
      type: record.transactionType,
      assetOrMethod: record.asset,
      amountLabel: new Intl.NumberFormat('en-ZA', {
        style: 'currency',
        currency: record.currency,
      }).format(record.amount),
      status: record.status,
      mode: record.mode,
      simulated: true,
      balanceSource: 'demo',
    }),
  )

  const columns: Column<TransactionRecord>[] = [
    { key: 'date', header: 'Date', render: (r) => r.date },
    { key: 'type', header: 'Type', render: (r) => r.type },
    { key: 'method', header: 'Method', render: (r) => r.assetOrMethod },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => r.amountLabel,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge>{r.status}</Badge>,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-primary">
            Funding &amp; transfers · {accountMode.toUpperCase()}
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Deposits &amp; Withdrawals
          </h1>
        </div>
        <Badge tone="warning">Payment gateways disabled</Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <Tabs
            tabs={[
              { id: 'deposit', label: 'Deposit' },
              { id: 'withdraw', label: 'Withdraw' },
            ]}
            activeTab={tab}
            onChange={(id) => setTab(id as 'deposit' | 'withdraw')}
            label="Funding action"
          />

          {tab === 'withdraw' ? (
            <>
              <p className="text-sm text-text-muted">
                Withdrawals are assisted by Support. No funds are moved from
                this screen.
              </p>
              <TextField label="Full name" value={callbackName} readOnly />
              <TextField label="Email" value={authenticatedEmail} readOnly />
              <TextField
                label="Requested withdrawal amount (ZAR, optional)"
                type="number"
                min="0.01"
                value={callbackAmount}
                onChange={(e) => setCallbackAmount(e.target.value)}
              />
              <label className="flex flex-col gap-1 text-left text-sm font-semibold text-on-surface">
                Note (optional)
                <textarea
                  className="min-h-20 rounded-md border border-white/12 bg-panel px-3 py-2 font-normal outline-none focus:border-primary-container"
                  value={callbackNote}
                  onChange={(e) => setCallbackNote(e.target.value)}
                  maxLength={2000}
                />
              </label>
              <Checkbox
                label="I confirm Support may contact me about this request."
                checked={callbackConfirmed}
                onChange={(e) => setCallbackConfirmed(e.target.checked)}
              />
              <Button
                disabled={
                  callbackSubmitting ||
                  callbackSubmitted ||
                  !callbackName ||
                  !authenticatedEmail ||
                  !callbackConfirmed
                }
                onClick={() => {
                  setCallbackSubmitting(true)
                  void createWithdrawalCallbackRequest({
                    fullName: callbackName,
                    email: authenticatedEmail,
                    amountZar: callbackAmount ? Number(callbackAmount) : null,
                    note: callbackNote.trim() || null,
                  })
                    .then(() => {
                      setCallbackSubmitted(true)
                      pushToast({
                        tone: 'success',
                        title: 'Callback request sent',
                      })
                    })
                    .catch((error: unknown) =>
                      pushToast({
                        tone: 'warning',
                        title: 'Callback request could not be sent',
                        message:
                          error instanceof Error
                            ? error.message
                            : 'Try again later.',
                      }),
                    )
                    .finally(() => setCallbackSubmitting(false))
                }}
              >
                {callbackSubmitted
                  ? 'Callback requested'
                  : 'Request a Callback'}
              </Button>
              <p className="text-xs text-text-muted">
                Support: {appEnvironment.supportEmail}
                {appEnvironment.supportPhone
                  ? ` · ${appEnvironment.supportPhone}`
                  : ' · Phone pending'}
                {appEnvironment.supportWhatsapp
                  ? ` · WhatsApp ${appEnvironment.supportWhatsapp}`
                  : ' · WhatsApp pending'}
              </p>
            </>
          ) : (
            <>
              <SelectField
                label="Deposit rail (disabled pending PSP/custody/compliance)"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                options={depositRails.map((rail) => ({
                  value: rail.id,
                  label: `${rail.label} (Pending)`,
                }))}
                disabled
              />
              <p className="text-xs text-text-muted">
                No real funds are processed. PSP, custody, and compliance
                approval are required before a deposit amount can be accepted.
              </p>
              <Button disabled>Deposit rails pending</Button>
            </>
          )}
        </Card>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          <h2 className="text-xl font-semibold text-text-primary">
            {accountMode === 'demo'
              ? 'Demo Ledger (Simulated)'
              : 'Live Transfer History'}
          </h2>
          {accountMode === 'demo' ? (
            <DataTable
              columns={columns}
              rows={[...transferRows, ...demoTransactions]}
              getKey={(r) => r.id}
            />
          ) : (
            <EmptyState
              title="No transfer requests yet"
              description="Approved manual EFT deposits and withdrawals will appear here when recorded."
            />
          )}
        </div>
      </div>
    </div>
  )
}

export function CustomerSecurityPage() {
  const { session } = useSession()
  const { preferredCurrency, setPreferredCurrency } =
    useOutletContext<CustomerOutletContext>()
  const { pushToast } = useToast()
  const [tab, setTab] = useState('profile')
  const currency = preferredCurrency
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)
  const [notificationSaved, setNotificationSaved] = useState(false)
  const [displayName, setDisplayName] = useState(session?.displayName ?? '')
  const [accountStatus, setAccountStatus] = useState('')
  const [loadingAccount, setLoadingAccount] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const backendAccount = session?.simulated === false && Boolean(session.userId)

  useEffect(() => {
    if (!backendAccount || !session?.userId) return
    queueMicrotask(() => setLoadingAccount(true))
    readCustomerAccount(session.userId)
      .then((account) => {
        setDisplayName(account.profile.display_name ?? '')
        setAccountStatus(account.status.status)
        setPreferredCurrency(account.preferences.preferred_currency)
      })
      .catch(() =>
        pushToast({
          tone: 'warning',
          title: 'Account details could not be loaded',
        }),
      )
      .finally(() => setLoadingAccount(false))
  }, [backendAccount, session?.userId, pushToast, setPreferredCurrency])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-primary">Identity &amp; preferences</p>
        <h1 className="mt-1 text-3xl font-semibold text-text-primary">
          Profile &amp; Security
        </h1>
      </div>

      <Tabs
        tabs={[
          { id: 'profile', label: 'Profile & Currency' },
          { id: 'notifications', label: 'Notifications' },
        ]}
        activeTab={tab}
        onChange={setTab}
        label="Security sections"
      />

      {tab === 'profile' ? (
        <Card className="flex max-w-xl flex-col gap-4">
          <TextField
            label="Display name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            disabled={loadingAccount}
          />
          {accountStatus ? (
            <Badge tone={accountStatus === 'active' ? 'positive' : 'warning'}>
              Account: {accountStatus}
            </Badge>
          ) : null}
          <SelectField
            label="Preferred display currency"
            value={currency}
            onChange={(e) => {
              const next = e.target.value === 'USD' ? 'USD' : 'ZAR'
              setPreferredCurrency(next)
            }}
            options={[
              { value: 'ZAR', label: 'South African Rand (ZAR)' },
              { value: 'USD', label: 'US Dollar (USD)' },
            ]}
          />
          <Button
            className="w-fit"
            disabled={savingProfile || !displayName.trim()}
            onClick={async () => {
              if (!backendAccount || !session?.userId) {
                updateDevDisplayName(displayName)
                window.dispatchEvent(new Event('gth:session-updated'))
                pushToast({
                  tone: 'info',
                  title: 'Preference noted locally',
                  message: `Display currency set to ${currency} for this preview.`,
                })
                return
              }
              setSavingProfile(true)
              try {
                await updateCustomerProfile(session.userId, displayName)
                await updateCustomerPreferences(session.userId, currency)
                updateDevDisplayName(displayName)
                window.dispatchEvent(new Event('gth:session-updated'))
                pushToast({
                  tone: 'success',
                  title: 'Profile saved',
                  message: `Display currency remains ${currency}.`,
                })
              } catch (cause) {
                pushToast({
                  tone: 'warning',
                  title: 'Unable to save profile',
                  message:
                    cause instanceof Error
                      ? cause.message
                      : 'Please try again.',
                })
              } finally {
                setSavingProfile(false)
              }
            }}
          >
            Save Preferences
          </Button>
        </Card>
      ) : null}

      {tab === 'notifications' ? (
        <Card className="flex max-w-xl flex-col gap-4">
          <div>
            <h2 className="text-lg font-semibold">Notification preferences</h2>
            <p className="mt-1 text-sm text-text-muted">
              Choose which account updates you want to see in the portal.
            </p>
          </div>
          <Checkbox
            label="Account & order status emails"
            description="Show account and order status updates in the portal."
            checked={emailAlerts}
            onChange={(e) => {
              setEmailAlerts(e.target.checked)
              setNotificationSaved(true)
            }}
          />
          <Checkbox
            label="Security & sign-in alerts"
            description="Notify on new device sign-ins."
            checked={securityAlerts}
            onChange={(e) => {
              setSecurityAlerts(e.target.checked)
              setNotificationSaved(true)
            }}
          />
          {notificationSaved ? (
            <p className="text-xs text-positive">
              Notification preferences updated.
            </p>
          ) : null}
        </Card>
      ) : null}
    </div>
  )
}

export function CustomerSupportPage() {
  const { accountMode, simulation } = useOutletContext<CustomerOutletContext>()
  const { session } = useSession()
  const { pushToast } = useToast()
  const [tab, setTab] = useState('tickets')
  const [tickets, setTickets] = useState<SupportTicket[]>(
    simulation ? simulatedSupportTickets : [],
  )
  const [subject, setSubject] = useState('')
  const [subjectError, setSubjectError] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [chatLog, setChatLog] = useState<string[]>([
    'Support: Ask a question about your account or platform onboarding.',
  ])
  const activeTab = accountMode === 'live' && tab === 'demo' ? 'tickets' : tab

  const columns: Column<SupportTicket>[] = [
    { key: 'id', header: 'Ticket', render: (r) => r.id },
    { key: 'subject', header: 'Subject', render: (r) => r.subject },
    { key: 'category', header: 'Category', render: (r) => r.category },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Badge>{r.status}</Badge>,
    },
    {
      key: 'updated',
      header: 'Updated',
      render: (r) => new Date(r.updatedAt).toLocaleString('en-ZA'),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-primary">Help &amp; learning</p>
        <h1 className="mt-1 text-3xl font-semibold text-text-primary">
          {accountMode === 'demo' && !simulation
            ? 'Support, Learning & Demo Controls'
            : 'Support & Learning'}
        </h1>
      </div>

      <Tabs
        tabs={[
          { id: 'tickets', label: 'Support Tickets' },
          {
            id: 'chat',
            label: 'Support Chat',
          },
          { id: 'learning', label: 'Digital Learning' },
          ...(accountMode === 'demo' && !simulation
            ? [{ id: 'demo', label: 'Demo Management' }]
            : []),
        ]}
        activeTab={activeTab}
        onChange={setTab}
        label="Support sections"
      />

      {activeTab === 'tickets' ? (
        <div className="flex flex-col gap-6">
          <Card className="flex max-w-xl flex-col gap-4">
            <h2 className="text-lg font-semibold">Open a support ticket</h2>
            <p className="text-sm text-text-muted">
              {simulation
                ? 'Simulated examples are kept in this Demo workspace.'
                : 'Send a customer enquiry to the support team.'}
            </p>
            <form
              className="flex flex-col gap-2"
              onSubmit={async (e) => {
                e.preventDefault()
                const normalizedSubject = subject.trim()
                if (normalizedSubject.length < 4) {
                  setSubjectError(
                    'Enter at least four non-whitespace characters.',
                  )
                  return
                }
                if (!simulation) {
                  const email =
                    session && 'email' in session ? (session.email ?? '') : ''
                  try {
                    const created = await createSupportTicket({
                      email,
                      subject: normalizedSubject,
                      message: normalizedSubject,
                      userId: session?.userId ?? null,
                    })
                    setTickets((prev) => [
                      {
                        id: created.id,
                        subject: created.subject,
                        category: 'General',
                        status: 'Open',
                        updatedAt: created.updated_at,
                        simulated: false,
                      },
                      ...prev,
                    ])
                    setSubject('')
                    setSubjectError('')
                    pushToast({
                      tone: 'success',
                      title: 'Support enquiry submitted',
                    })
                  } catch (error: unknown) {
                    pushToast({
                      tone: 'warning',
                      title: 'Support enquiry could not be submitted',
                      message:
                        error instanceof Error
                          ? error.message
                          : 'The support service returned an unknown error.',
                    })
                  }
                  return
                }
                setTickets((prev) => [
                  {
                    id: `TKT-${1053 + prev.length}`,
                    subject: normalizedSubject,
                    category: 'General',
                    status: 'Open',
                    updatedAt: new Date().toISOString(),
                    simulated: true,
                  },
                  ...prev,
                ])
                setSubject('')
                setSubjectError('')
                pushToast({
                  tone: 'success',
                  title: 'Preview ticket added locally',
                })
              }}
            >
              {simulation ? (
                <SelectField
                  label="Sample ticket subject"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  options={[
                    { value: '', label: 'Choose a sample subject' },
                    {
                      value: 'How do I read the portfolio chart?',
                      label: 'How do I read the portfolio chart?',
                    },
                    {
                      value: 'How do I add a market to my watchlist?',
                      label: 'How do I add a market to my watchlist?',
                    },
                  ]}
                />
              ) : (
                <TextField
                  label="Subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value)
                    if (e.target.value.trim().length >= 4) {
                      setSubjectError('')
                    }
                  }}
                  placeholder="Describe your question…"
                  required
                  minLength={4}
                  error={subjectError}
                />
              )}
              <Button
                type="submit"
                className="w-fit"
                disabled={Boolean(simulation && !subject)}
              >
                {simulation ? 'Add Preview Ticket' : 'Submit Support Enquiry'}
              </Button>
            </form>
          </Card>
          <DataTable columns={columns} rows={tickets} getKey={(r) => r.id} />
        </div>
      ) : null}
      {activeTab === 'chat' ? (
        <Card className="flex max-w-2xl flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-md border border-white/8 bg-panel-raised p-4 text-sm">
            {chatLog.map((line, i) => (
              <p key={i} className="text-on-surface-variant">
                {line}
              </p>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!chatInput.trim()) return
              if (!simulation) {
                const email =
                  session && 'email' in session ? (session.email ?? '') : ''
                try {
                  await createSupportTicket({
                    email,
                    subject: 'Support chat',
                    message: chatInput.trim(),
                    userId: session?.userId ?? null,
                    channel: 'chat',
                  })
                  pushToast({ tone: 'success', title: 'Chat enquiry recorded' })
                } catch (error: unknown) {
                  pushToast({
                    tone: 'warning',
                    title: 'Chat enquiry could not be recorded',
                    message:
                      error instanceof Error
                        ? error.message
                        : 'The support service returned an unknown error.',
                  })
                  return
                }
              }
              setChatLog((prev) => [
                ...prev,
                `You: ${chatInput.trim()}`,
                simulation
                  ? 'Support: You can review simulated orders and transfers in History.'
                  : 'Support: Your enquiry has been recorded for follow-up.',
              ])
              setChatInput('')
            }}
          >
            {simulation ? (
              <SelectField
                label="Sample chat message"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                options={[
                  { value: '', label: 'Choose a sample question' },
                  {
                    value: 'Where are my simulated orders?',
                    label: 'Where are my simulated orders?',
                  },
                  {
                    value: 'Where are my simulated transfers?',
                    label: 'Where are my simulated transfers?',
                  },
                ]}
              />
            ) : (
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a preview message…"
                aria-label="Live chat message"
                className="flex-1 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface"
              />
            )}
            <Button type="submit" disabled={Boolean(simulation && !chatInput)}>
              Send
            </Button>
          </form>
        </Card>
      ) : null}

      {activeTab === 'learning' ? (
        <div className="rounded-2xl bg-surface-low p-8">
          <Badge tone="warning">Coming Soon</Badge>
          <h2 className="mt-3 text-lg font-semibold">Digital Learning</h2>
          <p className="mt-2 text-sm text-text-muted">
            Learning materials are being prepared and are not currently
            available in the Demo workspace.
          </p>
        </div>
      ) : null}

      {activeTab === 'demo' && accountMode === 'demo' ? (
        <Card className="flex max-w-xl flex-col gap-4">
          <h2 className="text-lg font-semibold">Demo Account Management</h2>
          <p className="text-sm text-text-muted">
            Demo balances (R 100,000.00 simulated) are strictly separated from
            Live accounts and cannot be transferred or withdrawn.
          </p>
          <Button
            variant="secondary"
            className="w-fit"
            onClick={() =>
              pushToast({
                tone: 'info',
                title: 'Demo reset preview',
                message:
                  'Demo balance reset will sync with backend demo state once connected.',
              })
            }
          >
            Reset Demo Balance (Preview)
          </Button>
        </Card>
      ) : null}
    </div>
  )
}

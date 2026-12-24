import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { CustomerOutletContext } from '../../layouts/CustomerLayout'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import {
  DataTable,
  Pagination,
  type Column,
} from '../../components/ui/DataTable'
import { Dialog } from '../../components/ui/Dialog'
import { EmptyState, ErrorState } from '../../components/ui/FeedbackStates'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { SelectField } from '../../components/ui/SelectField'
import { Tabs } from '../../components/ui/Tabs'
import { TextField } from '../../components/ui/TextField'
import { demoHistoryTransactions, demoOrderHistory } from '../../mock/accounts'
import { assetCategoryColors } from '../../utils/assetColors'
import type {
  DemoHistoryTransaction,
  DemoOrderHistoryRecord,
} from '../../types/domain'
import {
  filterDemoOrders,
  filterDemoTransactions,
} from '../../utils/historyFilters'
import {
  listMyLedgerEntries,
  listMyTransferRequests,
  type LedgerEntry,
  type TransferRequest,
} from '../../services/transferService'

type HistoryTab = 'transactions' | 'orders'
type SelectedRecord =
  | { kind: 'transaction'; record: DemoHistoryTransaction }
  | { kind: 'order'; record: DemoOrderHistoryRecord }
  | null

const pageSize = 5

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('en-ZA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Johannesburg',
  }).format(new Date(value))
}

function formatAmount(amount: number, currency: 'USD' | 'ZAR') {
  return new Intl.NumberFormat(currency === 'ZAR' ? 'en-ZA' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/8 py-3 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="break-all text-sm font-medium text-text-primary sm:text-right">
        {value}
      </dd>
    </div>
  )
}

export function CustomerHistoryPage() {
  const { accountMode, simulation } = useOutletContext<CustomerOutletContext>()
  const [tab, setTab] = useState<HistoryTab>('transactions')
  const [liveLedger, setLiveLedger] = useState<LedgerEntry[]>([])
  const [liveTransfers, setLiveTransfers] = useState<TransferRequest[]>([])
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState('')
  const [historyReloadKey, setHistoryReloadKey] = useState(0)
  const [query, setQuery] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [transactionType, setTransactionType] = useState('All')
  const [orderType, setOrderType] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState<SelectedRecord>(null)

  useEffect(() => {
    if (accountMode !== 'live') return
    let active = true
    queueMicrotask(() => {
      if (!active) return
      setLiveLoading(true)
      setLiveError('')
    })
    void Promise.all([listMyLedgerEntries(), listMyTransferRequests()])
      .then(([ledger, transfers]) => {
        if (!active) return
        setLiveLedger(ledger)
        setLiveTransfers(transfers)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setLiveError(
          cause instanceof Error
            ? cause.message
            : 'Live account history could not be loaded.',
        )
      })
      .finally(() => {
        if (active) setLiveLoading(false)
      })
    return () => {
      active = false
    }
  }, [accountMode, historyReloadKey])

  const filteredTransactions = filterDemoTransactions(
    [...(simulation?.transfers ?? []), ...demoHistoryTransactions],
    {
      query,
      fromDate,
      toDate,
      type: transactionType,
    },
  )
  const filteredOrders = filterDemoOrders(
    [...(simulation?.orders ?? []), ...demoOrderHistory],
    {
      query,
      fromDate,
      toDate,
      type: orderType,
    },
  )
  const activeCount =
    tab === 'transactions' ? filteredTransactions.length : filteredOrders.length
  const totalPages = Math.max(1, Math.ceil(activeCount / pageSize))

  function resetPage() {
    setPage(1)
  }

  const transactionColumns: Column<DemoHistoryTransaction>[] = [
    { key: 'reference', header: 'Reference', render: (row) => row.reference },
    {
      key: 'dateTime',
      header: 'Date & time',
      render: (row) => formatDateTime(row.dateTime),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => row.transactionType,
    },
    { key: 'asset', header: 'Asset / method', render: (row) => row.asset },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => formatAmount(row.amount, row.currency),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge tone="warning">{row.status}</Badge>,
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => (
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          aria-label={`View transaction ${row.reference}`}
          onClick={() =>
            setSelectedRecord({ kind: 'transaction', record: row })
          }
        >
          View
        </Button>
      ),
    },
  ]

  const orderColumns: Column<DemoOrderHistoryRecord>[] = [
    {
      key: 'reference',
      header: 'Order reference',
      render: (row) => row.reference,
    },
    {
      key: 'dateTime',
      header: 'Date & time',
      render: (row) => formatDateTime(row.dateTime),
    },
    {
      key: 'asset',
      header: 'Asset / category',
      render: (row) => (
        <span>
          {row.asset}
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <span
              className="h-1.5 w-1.5 rounded-full"
              aria-hidden="true"
              style={{ background: assetCategoryColors[row.category] }}
            />
            {row.category}
          </span>
        </span>
      ),
    },
    {
      key: 'orderType',
      header: 'Side / order type',
      render: (row) => `${row.side} · ${row.orderType}`,
    },
    {
      key: 'quantity',
      header: 'Quantity',
      align: 'right',
      render: (row) => `${row.quantity} ${row.quantityUnit}`,
    },
    {
      key: 'status',
      header: 'Execution status',
      render: (row) => <Badge tone="warning">{row.executionStatus}</Badge>,
    },
    {
      key: 'broker',
      header: 'Execution reference',
      render: (row) => row.brokerReference,
    },
    {
      key: 'details',
      header: 'Details',
      render: (row) => (
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          aria-label={`View order ${row.reference}`}
          onClick={() => setSelectedRecord({ kind: 'order', record: row })}
        >
          View
        </Button>
      ),
    },
  ]

  const liveLedgerColumns: Column<LedgerEntry>[] = [
    {
      key: 'created_at',
      header: 'Date & time',
      render: (row) => formatDateTime(row.created_at),
    },
    {
      key: 'entry_type',
      header: 'Cash activity',
      render: (row) => row.entry_type.replaceAll('_', ' '),
    },
    {
      key: 'amount_zar',
      header: 'Amount',
      align: 'right',
      render: (row) => formatAmount(row.amount_zar, 'ZAR'),
    },
    {
      key: 'balance_delta_zar',
      header: 'Balance change',
      align: 'right',
      render: (row) =>
        `${row.balance_delta_zar > 0 ? '+' : ''}${formatAmount(row.balance_delta_zar, 'ZAR')}`,
    },
  ]

  const liveTransferColumns: Column<TransferRequest>[] = [
    {
      key: 'created_at',
      header: 'Submitted',
      render: (row) => formatDateTime(row.created_at),
    },
    {
      key: 'transfer_type',
      header: 'Type',
      render: (row) =>
        row.transfer_type === 'DEPOSIT'
          ? 'Deposit request'
          : 'Withdrawal request',
    },
    {
      key: 'reference_code',
      header: 'Reference',
      render: (row) => row.reference_code,
    },
    {
      key: 'amount_zar',
      header: 'Amount',
      align: 'right',
      render: (row) => formatAmount(row.amount_zar, 'ZAR'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          tone={
            row.status === 'APPROVED'
              ? 'positive'
              : row.status === 'REJECTED'
                ? 'negative'
                : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
  ]

  if (accountMode === 'live') {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="label-micro text-warning">
            Live account history · cash ledger
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Transaction &amp; Order History
          </h1>
        </div>
        <Tabs
          tabs={[
            { id: 'transactions', label: 'Cash activity' },
            { id: 'orders', label: 'Orders' },
          ]}
          activeTab={tab}
          onChange={(next) => setTab(next as HistoryTab)}
          label="Live account history sections"
        />
        {tab === 'transactions' ? (
          liveError ? (
            <ErrorState
              title="Live account history unavailable"
              description={liveError}
              onRetry={() => setHistoryReloadKey((key) => key + 1)}
            />
          ) : liveLoading ? (
            <EmptyState
              title="Loading account history"
              description="Fetching transfer requests and posted cash ledger entries."
            />
          ) : (
            <>
              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-text-primary">
                  Transfer requests
                </h2>
                <DataTable
                  columns={liveTransferColumns}
                  rows={liveTransfers}
                  getKey={(row) => row.id}
                  emptyMessage="No live transfer requests."
                />
              </section>
              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-text-primary">
                  Posted cash ledger
                </h2>
                <DataTable
                  columns={liveLedgerColumns}
                  rows={liveLedger}
                  getKey={(row) => row.id}
                  emptyMessage="No posted cash activity yet."
                />
              </section>
            </>
          )
        ) : (
          <EmptyState
            title="Live order history unavailable"
            description="No broker order or execution feed is connected. Orders will appear here only after a broker integration is configured."
          />
        )}
      </div>
    )
  }

  const transactionRows = filteredTransactions.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )
  const orderRows = filteredOrders.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-micro text-primary">
            Demo history · simulated records only
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-text-primary">
            Transaction &amp; Order History
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted">
            These local examples are simulated and are not payment or execution
            records. No transactions or orders were executed.
          </p>
        </div>
        <Badge tone="warning">DEMO · SIMULATED</Badge>
      </div>

      <Tabs
        tabs={[
          { id: 'transactions', label: 'Transactions & transfers' },
          { id: 'orders', label: 'Orders' },
        ]}
        activeTab={tab}
        onChange={(next) => {
          setTab(next as HistoryTab)
          resetPage()
        }}
        label="History sections"
      />

      <section className="flex flex-col gap-4" aria-label="History filters">
        <SearchFilterBar
          query={query}
          onQueryChange={(value) => {
            setQuery(value)
            resetPage()
          }}
          placeholder={
            tab === 'transactions'
              ? 'Search reference, type, asset, or amount…'
              : 'Search order reference, asset, or status…'
          }
        />

        <Card className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField
            label="From date"
            type="date"
            value={fromDate}
            onChange={(event) => {
              setFromDate(event.target.value)
              resetPage()
            }}
          />
          <TextField
            label="To date"
            type="date"
            value={toDate}
            onChange={(event) => {
              setToDate(event.target.value)
              resetPage()
            }}
          />
          {tab === 'transactions' ? (
            <SelectField
              label="Transaction type"
              value={transactionType}
              onChange={(event) => {
                setTransactionType(event.target.value)
                resetPage()
              }}
              options={[
                { value: 'All', label: 'All transaction types' },
                { value: 'Deposit', label: 'Deposits' },
                { value: 'Withdrawal', label: 'Withdrawals' },
                { value: 'Buy', label: 'Buys' },
                { value: 'Sell', label: 'Sells' },
              ]}
            />
          ) : (
            <SelectField
              label="Order type"
              value={orderType}
              onChange={(event) => {
                setOrderType(event.target.value)
                resetPage()
              }}
              options={[
                { value: 'All', label: 'All order types' },
                { value: 'market', label: 'Market' },
                { value: 'limit', label: 'Limit' },
                { value: 'stop', label: 'Stop' },
              ]}
            />
          )}
          <div className="sm:col-span-2 lg:col-span-3">
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('')
                setFromDate('')
                setToDate('')
                setTransactionType('All')
                setOrderType('All')
                resetPage()
              }}
            >
              Clear filters
            </Button>
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-3" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-text-primary">
            {tab === 'transactions' ? 'Transactions & transfers' : 'Orders'}
          </h2>
          <span className="text-sm text-text-muted">
            {activeCount} simulated Demo{' '}
            {activeCount === 1 ? 'record' : 'records'}
          </span>
        </div>
        {tab === 'transactions' ? (
          <>
            <DataTable
              columns={transactionColumns}
              rows={transactionRows}
              getKey={(row) => row.reference}
              emptyMessage="No simulated Demo transactions match these filters."
            />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        ) : (
          <>
            <DataTable
              columns={orderColumns}
              rows={orderRows}
              getKey={(row) => row.reference}
              emptyMessage="No simulated Demo orders match these filters."
            />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      <Dialog
        open={selectedRecord !== null}
        onClose={() => setSelectedRecord(null)}
        title={
          selectedRecord?.kind === 'transaction'
            ? 'Transaction details'
            : 'Order details'
        }
        description="Simulated Demo record · no real-world operation occurred"
      >
        {selectedRecord?.kind === 'transaction' ? (
          <dl>
            <DetailItem
              label="Reference"
              value={selectedRecord.record.reference}
            />
            <DetailItem
              label="Transaction type"
              value={selectedRecord.record.transactionType}
            />
            <DetailItem
              label="Asset / method"
              value={selectedRecord.record.asset}
            />
            <DetailItem
              label="Date & time"
              value={formatDateTime(selectedRecord.record.dateTime)}
            />
            <DetailItem
              label="Amount"
              value={formatAmount(
                selectedRecord.record.amount,
                selectedRecord.record.currency,
              )}
            />
            <DetailItem label="Status" value="Simulated — not a payment" />
          </dl>
        ) : null}
        {selectedRecord?.kind === 'order' ? (
          <dl>
            <DetailItem
              label="Order reference"
              value={selectedRecord.record.reference}
            />
            <DetailItem label="Asset" value={selectedRecord.record.asset} />
            <DetailItem
              label="Category"
              value={selectedRecord.record.category}
            />
            <DetailItem
              label="Side / order type"
              value={`${selectedRecord.record.side} · ${selectedRecord.record.orderType}`}
            />
            <DetailItem
              label="Quantity"
              value={`${selectedRecord.record.quantity} ${selectedRecord.record.quantityUnit}`}
            />
            <DetailItem
              label="Execution status"
              value={selectedRecord.record.executionStatus}
            />
            <DetailItem
              label="Execution reference"
              value={selectedRecord.record.brokerReference}
            />
            <DetailItem
              label="Date & time"
              value={formatDateTime(selectedRecord.record.dateTime)}
            />
          </dl>
        ) : null}
      </Dialog>
    </div>
  )
}

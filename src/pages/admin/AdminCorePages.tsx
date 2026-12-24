import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { Tabs } from '../../components/ui/Tabs'
import { routes } from '../../config/routes'
import {
  listAuditEvents,
  listCustomers,
  listFinanceBalances,
  setAccountStatus,
  type AdminAuditEvent,
  type AdminCustomer,
  type AdminFinanceBalance,
} from '../../services/adminService'

export function AdminOverviewPage() {
  const [events, setEvents] = useState<AdminAuditEvent[]>([])
  const [auditError, setAuditError] = useState('')
  const [customerCount, setCustomerCount] = useState<number | null>(null)
  useEffect(() => {
    listAuditEvents(20)
      .then(setEvents)
      .catch((cause) =>
        setAuditError(
          cause instanceof Error
            ? cause.message
            : 'Audit events could not be loaded',
        ),
      )
  }, [])

  useEffect(() => {
    listCustomers()
      .then((customers) => setCustomerCount(customers.length))
      .catch(() => setCustomerCount(0))
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Operations command center</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Administrator Overview
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Live operational metrics are shown only from verified sources. Manual
          EFT operations remain in the dedicated approval queue, while the live
          market-data feed is pending client API activation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-t-2 border-t-electric-blue">
          <p className="label-micro text-text-muted">Registered Customers</p>
          <p className="mt-2 text-lg font-bold text-text-primary">
            {customerCount ?? '—'}
          </p>
          <Link
            to={routes.admin.customers}
            className="mt-2 inline-block text-xs text-primary"
          >
            Customer directory →
          </Link>
        </Card>
        <Card className="border-t-2 border-t-warning">
          <p className="label-micro text-text-muted">Market Feed</p>
          <p className="mt-2 text-lg font-bold text-warning">
            Activation pending
          </p>
          <Link
            to={routes.admin.brokers}
            className="mt-2 inline-block text-xs text-primary"
          >
            Market feed readiness
          </Link>
        </Card>
        <Card className="border-t-2 border-t-brand-cyan">
          <p className="label-micro text-text-muted">Manual EFT</p>
          <p className="mt-2 text-lg font-bold text-positive">
            Active as configured
          </p>
          <Link
            to={routes.admin.transfers}
            className="mt-2 inline-block text-xs text-primary"
          >
            EFT approvals
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="label-micro text-secondary">Market Trajectory</p>
          <h2 className="mt-1 text-lg font-semibold text-text-primary">
            Read-only market trajectory placeholder
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            This space is reserved for the client-approved market-data view. No
            quote, performance, or execution claim is rendered until the
            approved source is available.
          </p>
          <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
            <div className="bg-panel-raised p-3">
              <span className="label-micro text-text-muted">Source</span>
              <p className="mt-1 text-on-surface">Client-approved feed</p>
            </div>
            <div className="bg-panel-raised p-3">
              <span className="label-micro text-text-muted">Display</span>
              <p className="mt-1 text-on-surface">Read-only trajectory</p>
            </div>
            <div className="bg-panel-raised p-3">
              <span className="label-micro text-text-muted">Mode</span>
              <p className="mt-1 text-on-surface">Ops-safe placeholder</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-text-primary">
            Recent Administrative Activity
          </h2>
          <div className="mt-4">
            {auditError ? (
              <EmptyState
                title="Audit events unavailable"
                description={auditError}
              />
            ) : events.length === 0 ? (
              <EmptyState
                title="No administrative activity"
                description="Server-authorized actions will appear here."
              />
            ) : (
              <ul className="space-y-2">
                {events.slice(0, 8).map((event) => (
                  <li
                    key={event.id}
                    className="rounded-md border border-white/8 bg-panel-raised px-3 py-2 text-xs"
                  >
                    <span className="font-semibold">{event.action}</span>
                    <span className="ml-2 text-text-muted">
                      {new Date(event.occurred_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

export function AdminCustomersPage() {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    listCustomers()
      .then(setCustomers)
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : 'Unable to load customers',
        ),
      )
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(
    () =>
      customers.filter((customer) => {
        const haystack =
          `${customer.user_id} ${customer.display_name ?? ''}`.toLowerCase()
        return (
          haystack.includes(query.toLowerCase()) &&
          (statusFilter === 'All' ||
            customer.status === statusFilter.toLowerCase())
        )
      }),
    [customers, query, statusFilter],
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Customer management</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Customer Directory
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Customer balances and portfolios are read-only. Administrators cannot
          edit balances, returns, or transactions.
        </p>
      </div>

      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search customer ID, name, or email…"
        categories={['All', 'Active', 'Suspended']}
        activeCategory={statusFilter}
        onCategoryChange={setStatusFilter}
      />

      {loading ? (
        <EmptyState
          title="Loading customers"
          description="Fetching the server-authorized customer directory."
        />
      ) : null}
      {error ? (
        <EmptyState
          title="Customer directory unavailable"
          description={error}
        />
      ) : null}
      {!loading && !error && filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="No accounts match the current filters."
        />
      ) : null}
      {!loading && !error && filtered.length > 0 ? (
        <div className="grid gap-3">
          {filtered.map((customer) => (
            <Card
              key={customer.user_id}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold">
                  {customer.display_name || 'Unnamed customer'}
                </p>
                <p className="text-xs text-text-muted">{customer.user_id}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  tone={
                    customer.status === 'active'
                      ? 'positive'
                      : customer.status === 'suspended'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {customer.status}
                </Badge>
                <SelectStatus
                  customer={customer}
                  onDone={(updated) => {
                    setCustomers((current) =>
                      current.map((item) =>
                        item.user_id === customer.user_id
                          ? { ...item, status: updated }
                          : item,
                      ),
                    )
                    setMessage(
                      'Account status updated and audit event recorded.',
                    )
                  }}
                />
              </div>
            </Card>
          ))}
        </div>
      ) : null}
      {message ? <p className="text-sm text-positive">{message}</p> : null}
    </div>
  )
}

function SelectStatus({
  customer,
  onDone,
}: {
  customer: AdminCustomer
  onDone: (status: string) => void
}) {
  const [value, setValue] = useState(customer.status)
  const [saving, setSaving] = useState(false)
  return (
    <select
      aria-label={`Status for ${customer.display_name ?? customer.user_id}`}
      className="rounded border border-white/15 bg-panel px-2 py-1 text-xs"
      value={value}
      disabled={saving}
      onChange={async (event) => {
        const next = event.target.value as 'active' | 'suspended' | 'closed'
        setValue(next)
        setSaving(true)
        try {
          await setAccountStatus(customer.user_id, next)
          onDone(next)
        } catch {
          setValue(customer.status)
        } finally {
          setSaving(false)
        }
      }}
    >
      <option value="active">Active</option>
      <option value="suspended">Suspended</option>
      <option value="closed">Closed</option>
    </select>
  )
}

export function AdminFinancePage() {
  const [tab, setTab] = useState('monitoring')
  const [balances, setBalances] = useState<AdminFinanceBalance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void listFinanceBalances()
      .then(setBalances)
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error
            ? cause.message
            : 'Customer balances could not be loaded',
        ),
      )
      .finally(() => setLoading(false))
  }, [])

  const totalBalance = balances.reduce(
    (total, account) => total + Number(account.available_balance_zar || 0),
    0,
  )
  const money = (value: number) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(value)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">
            Read-only oversight · no balance manipulation
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Financial Operations
          </h1>
        </div>
        <Button variant="secondary" className="opacity-60" disabled>
          Export follows verified records
        </Button>
      </div>

      <Tabs
        tabs={[
          { id: 'monitoring', label: 'Transaction Monitoring' },
          { id: 'reconciliation', label: 'Reconciliation' },
          { id: 'suspicious', label: 'Suspicious Activity' },
        ]}
        activeTab={tab}
        onChange={setTab}
        label="Financial operations sections"
      />

      {tab === 'monitoring' ? (
        <div className="flex flex-col gap-4">
          <Card>
            <p className="label-micro text-text-muted">Total available customer balance</p>
            <p className="mt-2 text-2xl font-bold text-text-primary">
              {loading ? '—' : money(totalBalance)}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Read-only ZAR ledger balance. Deposit and withdrawal reviews remain in EFT Approvals.
            </p>
          </Card>
          {error ? (
            <EmptyState title="Balances unavailable" description={error} />
          ) : loading ? (
            <EmptyState title="Loading balances" description="Fetching server-authorized customer balances." />
          ) : balances.length === 0 ? (
            <EmptyState title="No customer balances" description="Customer financial accounts will appear here after onboarding." />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-white/8">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-panel-raised text-xs uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Account status</th>
                    <th className="px-4 py-3 text-right">Available balance</th>
                    <th className="px-4 py-3">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {balances.map((account) => (
                    <tr key={account.user_id} className="border-t border-white/8">
                      <td className="px-4 py-3 font-semibold">{account.user_name || 'Customer'}</td>
                      <td className="px-4 py-3 text-text-muted">{account.user_email || '—'}</td>
                      <td className="px-4 py-3">{account.account_status || 'Unknown'}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-figures">
                        {money(Number(account.available_balance_zar || 0))}
                      </td>
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(account.updated_at).toLocaleString('en-ZA')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {tab === 'reconciliation' ? (
        <Card>
          <h2 className="text-lg font-semibold">Financial Reconciliation</h2>
          <p className="mt-2 text-sm text-text-muted">
            Reconciliation is scoped to approved manual EFT records. Demo
            practice activity is excluded from real-money settlement review.
          </p>
        </Card>
      ) : null}

      {tab === 'suspicious' ? (
        <EmptyState
          title="EFT review scope"
          description="Use EFT Approvals for deposit, withdrawal, and POP review. Customer enquiry records remain in Support; no balance or ledger edits are made here."
        />
      ) : null}
    </div>
  )
}

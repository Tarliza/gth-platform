import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { Tabs } from '../../components/ui/Tabs'
import { routes } from '../../config/routes'
import { platformStatusService } from '../../services/platformStatusService'
import {
  listAuditEvents,
  listCustomers,
  setAccountStatus,
  type AdminAuditEvent,
  type AdminCustomer,
} from '../../services/adminService'

export function AdminOverviewPage() {
  const integrations = platformStatusService.describeIntegrations()
  const [events, setEvents] = useState<AdminAuditEvent[]>([])
  const [auditError, setAuditError] = useState('')
  useEffect(() => {
    listAuditEvents(20)
      .then(setEvents)
      .catch((cause) =>
        setAuditError(
          cause instanceof Error ? cause.message : 'Audit data unavailable',
        ),
      )
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Operations command center</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Administrator Overview
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Live operational metrics await backend database, broker, and payment
          provider integration.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-t-2 border-t-electric-blue">
          <p className="label-micro text-text-muted">Registered Customers</p>
          <p className="mt-2 text-lg font-bold text-text-primary">
            Data unavailable
          </p>
          <Link
            to={routes.admin.customers}
            className="mt-2 inline-block text-xs text-primary"
          >
            Customer directory →
          </Link>
        </Card>
        <Card className="border-t-2 border-t-brand-violet">
          <p className="label-micro text-text-muted">Verification Requests</p>
          <p className="mt-2 text-lg font-bold text-text-primary">
            Data unavailable
          </p>
          <Link
            to={routes.admin.kyc}
            className="mt-2 inline-block text-xs text-primary"
          >
            KYC queue →
          </Link>
        </Card>
        <Card className="border-t-2 border-t-warning">
          <p className="label-micro text-text-muted">Broker Connectivity</p>
          <p className="mt-2 text-lg font-bold text-warning">
            Integration pending
          </p>
          <Link
            to={routes.admin.brokers}
            className="mt-2 inline-block text-xs text-primary"
          >
            Broker management →
          </Link>
        </Card>
        <Card className="border-t-2 border-t-brand-cyan">
          <p className="label-micro text-text-muted">Payment Services</p>
          <p className="mt-2 text-lg font-bold text-warning">Unavailable</p>
          <Link
            to={routes.admin.payments}
            className="mt-2 inline-block text-xs text-primary"
          >
            Payment gateways →
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-text-primary">
            Integration Status
          </h2>
          <ul className="mt-4 flex flex-col gap-2">
            {integrations.map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between rounded-md border border-white/8 bg-panel-raised px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-text-muted">{item.note}</p>
                </div>
                <Badge tone={item.configured ? 'positive' : 'warning'}>
                  {item.configured ? 'Configured' : 'Pending'}
                </Badge>
              </li>
            ))}
          </ul>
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
        const next = event.target.value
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
      <option value="pending">Pending</option>
      <option value="active">Active</option>
      <option value="suspended">Suspended</option>
      <option value="closed">Closed</option>
    </select>
  )
}

export function AdminKycPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Compliance queue</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          KYC &amp; Compliance
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Identity document collection and verification are disabled until
          encrypted backend storage is configured.
        </p>
      </div>

      <EmptyState
        title="Verification data unavailable"
        description="KYC submissions and review history cannot be queried until encrypted backend storage and verification services are connected."
      />
    </div>
  )
}

export function AdminFinancePage() {
  const [tab, setTab] = useState('monitoring')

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
        <Button variant="secondary" disabled>
          Export report unavailable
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
        <EmptyState
          title="Transaction data unavailable"
          description="Live deposits, withdrawals, and trade settlements are unavailable until payment providers and broker ledgers are connected."
        />
      ) : null}

      {tab === 'reconciliation' ? (
        <Card>
          <h2 className="text-lg font-semibold">Financial Reconciliation</h2>
          <p className="mt-2 text-sm text-text-muted">
            Reconciliation data is unavailable. Demo accounts are strictly
            excluded from live settlement reconciliation.
          </p>
        </Card>
      ) : null}

      {tab === 'suspicious' ? (
        <EmptyState
          title="Monitoring unavailable"
          description="Suspicious activity data cannot be queried until live transaction monitoring is connected."
        />
      ) : null}
    </div>
  )
}

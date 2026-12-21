import { useState } from 'react'
import { Activity, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { Tabs } from '../../components/ui/Tabs'
import { routes } from '../../config/routes'

type ActivitySection = 'orders' | 'history' | 'reports'

function UnavailableTable({
  headers,
  title,
  description,
}: {
  headers: string[]
  title: string
  description: string
}) {
  return (
    <div className="glass-panel overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/8 text-xs text-text-muted">
            {headers.map((header) => (
              <th key={header} scope="col" className="label-micro px-4 py-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={headers.length} className="px-6 py-10">
              <div
                className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center"
                role="status"
              >
                <Activity size={24} className="text-text-muted" />
                <h3 className="font-semibold text-text-primary">{title}</h3>
                <p className="text-sm text-text-muted">{description}</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function DisabledFilters({ activity = false }: { activity?: boolean }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-text-primary">
          Search &amp; filters
        </h2>
        <span className="text-xs text-text-muted">
          Pending verified execution feed
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
          Search records
          <input
            type="search"
            disabled
            placeholder="Order, asset, or customer reference"
            className="min-h-10 w-full rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
          {activity ? 'Activity type' : 'Order type'}
          <select
            disabled
            className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option>All {activity ? 'activity' : 'order'} types</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
          From date
          <input
            type="date"
            disabled
            className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
          To date
          <input
            type="date"
            disabled
            className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>
      </div>
    </Card>
  )
}

function OrderDetailsUnavailable() {
  return (
    <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-semibold text-text-primary">Order details</h2>
        <p className="mt-1 text-sm text-text-muted">
          Select an order from a verified monitoring feed to inspect its asset,
          quantity, execution status, execution reference, and event timestamps.
        </p>
      </div>
      <Button variant="secondary" disabled>
        Details unavailable
      </Button>
    </Card>
  )
}

export function AdminTradingActivityPage() {
  const [section, setSection] = useState<ActivitySection>('orders')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">
            Read-only oversight · no record editing
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Trading Activity
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted">
            Monitor customer orders and execution events without changing
            balances, trade outcomes, returns, or transaction records.
          </p>
        </div>
        <Badge tone="warning">Execution data unavailable</Badge>
      </div>

      <Tabs
        tabs={[
          { id: 'orders', label: 'Order monitoring' },
          { id: 'history', label: 'Activity history' },
          { id: 'reports', label: 'Reporting' },
        ]}
        activeTab={section}
        onChange={(next) => setSection(next as ActivitySection)}
        label="Trading activity sections"
      />

      {section === 'orders' ? (
        <div className="flex flex-col gap-4">
          <DisabledFilters />
          <UnavailableTable
            headers={[
              'Order reference',
              'Customer reference',
              'Asset / category',
              'Order type',
              'Quantity',
              'Execution status',
              'Execution reference',
              'Date & time',
              'Details',
            ]}
            title="Customer order feed unavailable"
            description="Order records will appear only after GTH's verified execution feed is connected. No simulated customer or execution data is shown in this oversight view."
          />
          <p className="text-sm text-text-muted">
            Manual EFT and POP records are reviewed in{' '}
            <Link
              className="text-primary hover:underline"
              to={routes.admin.transfers}
            >
              EFT Approvals
            </Link>
            ; automated gateway and execution feeds are separate.
          </p>
          <OrderDetailsUnavailable />
        </div>
      ) : null}

      {section === 'history' ? (
        <div className="flex flex-col gap-4">
          <DisabledFilters activity />
          <UnavailableTable
            headers={[
              'Activity reference',
              'Order reference',
              'Customer reference',
              'Asset / category',
              'Activity',
              'Execution status',
              'Execution reference',
              'Date & time',
            ]}
            title="Trading activity history unavailable"
            description="Immutable order and execution events require a connected, verified execution feed. This history remains read-only and contains no simulated records."
          />
          <p className="text-sm text-text-muted">
            For manual deposit, withdrawal, and POP review, go to{' '}
            <Link
              className="text-primary hover:underline"
              to={routes.admin.transfers}
            >
              EFT Approvals
            </Link>
            .
          </p>
        </div>
      ) : null}

      {section === 'reports' ? (
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <Card className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center gap-3">
              <FileText size={20} className="text-secondary" />
              <div>
                <h2 className="font-semibold text-text-primary">
                  Trading activity report
                </h2>
                <p className="text-sm text-text-muted">
                  Read-only report configuration
                </p>
              </div>
            </div>
            <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
              Reporting period
              <select
                disabled
                className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option>Select a period when data is available</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
              Report format
              <select
                disabled
                className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 text-sm text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option>Unavailable</option>
              </select>
            </label>
            <Button variant="secondary" className="opacity-60" disabled>
              Report generation pending
            </Button>
          </Card>
          <div className="min-w-0">
            <EmptyState
              title="Reporting data unavailable"
              description="Reports require verified customer order records, execution events from GTH's execution feed, and an authorized reporting service. No sample financial report is generated. Manual EFT records remain in EFT Approvals."
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

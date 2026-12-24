import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { Tabs } from '../../components/ui/Tabs'
import { routes } from '../../config/routes'
import {
  listAdminTransferRequests,
  type AdminTransferRequest,
} from '../../services/transferService'

type ActivitySection = 'orders' | 'funding' | 'reports'

function formatZar(value: number) {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
  }).format(value)
}

export function AdminTradingActivityPage() {
  const [section, setSection] = useState<ActivitySection>('orders')
  const [fundingRequests, setFundingRequests] = useState<
    AdminTransferRequest[]
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void listAdminTransferRequests(null, null)
      .then((requests) => {
        if (active) setFundingRequests(requests)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Funding activity could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const reportRows = [
    {
      label: 'Deposit requests',
      requests: fundingRequests.filter(
        (request) => request.transfer_type === 'DEPOSIT',
      ),
    },
    {
      label: 'Withdrawal requests',
      requests: fundingRequests.filter(
        (request) => request.transfer_type === 'WITHDRAWAL',
      ),
    },
    {
      label: 'Pending requests',
      requests: fundingRequests.filter(
        (request) => request.status === 'PENDING',
      ),
    },
    {
      label: 'Approved requests',
      requests: fundingRequests.filter(
        (request) => request.status === 'APPROVED',
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">Read-only operations</p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Activity &amp; Reports
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted">
            Funding records are read from the GTH transfer service. Broker
            orders and execution events remain unavailable until an execution
            provider is connected.
          </p>
        </div>
        <Badge tone="neutral">Read-only</Badge>
      </div>

      <Tabs
        tabs={[
          { id: 'orders', label: 'Broker orders' },
          { id: 'funding', label: 'Funding activity' },
          { id: 'reports', label: 'Funding report' },
        ]}
        activeTab={section}
        onChange={(next) => setSection(next as ActivitySection)}
        label="Operations activity sections"
      />

      {section === 'orders' ? (
        <EmptyState
          title="Broker order source not connected"
          description="No broker API or persisted order/execution feed is configured. This view will show real orders only after that integration is selected and verified; it does not display simulated records."
        />
      ) : null}

      {section === 'funding' ? (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted">
              Real manual EFT requests only. Bank details are not repeated in
              this activity view.
            </p>
            <Link
              className="text-sm text-primary hover:underline"
              to={routes.admin.transfers}
            >
              Open EFT approvals
            </Link>
          </Card>
          {error ? (
            <EmptyState
              title="Funding activity unavailable"
              description={error}
            />
          ) : loading ? (
            <EmptyState
              title="Loading funding activity"
              description="Fetching server-authorized transfer requests."
            />
          ) : fundingRequests.length === 0 ? (
            <EmptyState
              title="No funding requests"
              description="Customer manual EFT requests will appear here when submitted."
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-white/8">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-panel-raised text-xs uppercase tracking-wide text-text-muted">
                  <tr>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3 text-right">Amount (ZAR)</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {fundingRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="border-t border-white/8 align-top"
                    >
                      <td className="px-4 py-3 text-text-muted">
                        {new Date(request.created_at).toLocaleString('en-ZA')}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">
                          {request.user_name || 'Customer'}
                        </p>
                        <p className="text-xs text-text-muted">
                          {request.user_email || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3">{request.transfer_type}</td>
                      <td className="px-4 py-3 font-semibold">
                        {request.reference_code}
                      </td>
                      <td className="px-4 py-3 text-right tabular-figures">
                        {formatZar(request.amount_zar)}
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
      ) : null}

      {section === 'reports' ? (
        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="font-semibold text-text-primary">
              Manual EFT request totals
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Amounts group requested values by workflow status. They are not
              broker trades, settled bank totals, or investment performance.
            </p>
          </Card>
          {error ? (
            <EmptyState
              title="Funding report unavailable"
              description={error}
            />
          ) : loading ? (
            <EmptyState
              title="Loading funding report"
              description="Calculating totals from server-authorized transfer requests."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {reportRows.map(({ label, requests }) => (
                <Card key={label}>
                  <p className="label-micro text-text-muted">{label}</p>
                  <p className="mt-2 text-2xl font-bold tabular-figures text-text-primary">
                    {requests.length}
                  </p>
                  <p className="mt-1 text-sm tabular-figures text-text-muted">
                    {formatZar(
                      requests.reduce(
                        (total, request) => total + request.amount_zar,
                        0,
                      ),
                    )}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

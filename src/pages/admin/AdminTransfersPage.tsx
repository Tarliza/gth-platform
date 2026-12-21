import { useCallback, useEffect, useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SelectField } from '../../components/ui/SelectField'
import {
  createPopSignedUrl,
  listAdminTransferRequests,
  reviewTransfer,
  type AdminTransferRequest,
} from '../../services/transferService'

export function AdminTransfersPage() {
  const [type, setType] = useState('')
  const [status, setStatus] = useState('PENDING')
  const [rows, setRows] = useState<AdminTransferRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [working, setWorking] = useState('')
  const load = useCallback(() => {
    setLoading(true)
    void listAdminTransferRequests(type || null, status || null)
      .then(setRows)
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error
            ? cause.message
            : 'Unable to load transfer requests',
        ),
      )
      .finally(() => setLoading(false))
  }, [status, type])
  useEffect(() => {
    queueMicrotask(() => load())
  }, [load])
  async function act(row: AdminTransferRequest, next: 'APPROVED' | 'REJECTED') {
    const reason =
      next === 'REJECTED'
        ? window
            .prompt('Rejection reason (required):', 'POP unreadable')
            ?.trim()
        : undefined
    if (next === 'REJECTED' && !reason) return
    setWorking(row.id)
    try {
      await reviewTransfer(row.id, next, reason)
      load()
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Review failed')
    } finally {
      setWorking('')
    }
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Operations queue</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Transfers / EFT Approvals
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Review manual ZAR deposits and withdrawals. Approval is ledger-backed
          and concurrency-safe.
        </p>
      </div>
      <Card className="flex flex-wrap gap-4">
        <SelectField
          label="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          options={[
            { value: '', label: 'All types' },
            { value: 'DEPOSIT', label: 'Deposit' },
            { value: 'WITHDRAWAL', label: 'Withdrawal' },
          ]}
        />
        <SelectField
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'PENDING', label: 'Pending' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
          ]}
        />
      </Card>
      {error ? (
        <EmptyState title="Queue unavailable" description={error} />
      ) : loading ? (
        <EmptyState
          title="Loading requests"
          description="Fetching the server-authorized EFT queue."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No matching requests"
          description="Requests matching these filters will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-white/8">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="bg-panel-raised text-xs uppercase tracking-wide text-text-muted">
              <tr>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type / amount</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Bank details</th>
                <th className="px-4 py-3">POP</th>
                <th className="px-4 py-3">Status / actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-white/8 align-top">
                  <td className="px-4 py-3 text-text-muted">
                    {new Date(row.created_at).toLocaleString('en-ZA')}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {row.user_name || 'Customer'}
                    </p>
                    <p className="text-xs text-text-muted">{row.user_email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{row.transfer_type}</p>
                    <p className="font-semibold tabular-figures">
                      R {row.amount_zar.toFixed(2)}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {row.reference_code}
                  </td>
                  <td className="px-4 py-3 text-xs text-text-muted">
                    {row.transfer_type === 'WITHDRAWAL' ? (
                      <>
                        {row.withdrawal_bank_name}
                        <br />
                        {row.withdrawal_account_holder}
                        <br />
                        {row.withdrawal_account_number} ·{' '}
                        {row.withdrawal_branch_code}
                        <br />
                        {row.withdrawal_account_type}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {row.pop_path ? (
                      <button
                        type="button"
                        className="text-primary underline"
                        onClick={() =>
                          void createPopSignedUrl(row.pop_path!).then((url) =>
                            window.open(url, '_blank', 'noopener,noreferrer'),
                          )
                        }
                      >
                        View / download
                      </button>
                    ) : (
                      <span className="text-text-muted">Not supplied</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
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
                    {row.rejection_reason ? (
                      <p className="mt-2 max-w-40 text-xs text-negative">
                        {row.rejection_reason}
                      </p>
                    ) : null}
                    {row.status === 'PENDING' ? (
                      <div className="mt-3 flex gap-2">
                        <Button
                          disabled={working === row.id}
                          className="px-2 py-1 text-xs"
                          onClick={() => void act(row, 'APPROVED')}
                        >
                          Approve
                        </Button>
                        <Button
                          disabled={working === row.id}
                          variant="destructive"
                          className="px-2 py-1 text-xs"
                          onClick={() => void act(row, 'REJECTED')}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

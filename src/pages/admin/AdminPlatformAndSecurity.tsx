import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/Dialog'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SelectField } from '../../components/ui/SelectField'
import { Tabs } from '../../components/ui/Tabs'
import { TextField } from '../../components/ui/TextField'
import { useToast } from '../../components/ui/useToast'
import { getSupabaseClient } from '../../services/supabaseClient'
import type { Database } from '../../types/database'
import { learningModules } from '../../mock/accounts'
import type { AssetCategory } from '../../types/domain'
import { assetCategoryColors } from '../../utils/assetColors'

const investmentCategories: AssetCategory[] = [
  'Stocks',
  'Cryptocurrency',
  'Real estate',
  'Forex',
  'Indices',
  'Commodities',
]

export function AdminContentPage() {
  const { pushToast } = useToast()
  const [tab, setTab] = useState('website')
  const [announcement, setAnnouncement] = useState(
    'Real-money trading and funding await licensed integration.',
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Platform management</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Content, Categories &amp; Learning
        </h1>
      </div>

      <Tabs
        tabs={[
          { id: 'website', label: 'Website & Announcements' },
          { id: 'categories', label: 'Investment Categories' },
          { id: 'learning', label: 'Digital Learning' },
        ]}
        activeTab={tab}
        onChange={setTab}
        label="Content sections"
      />

      {tab === 'website' ? (
        <Card className="flex max-w-2xl flex-col gap-4">
          <TextField
            label="Global platform announcement"
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
          />
          <Button
            className="w-fit"
            onClick={() =>
              pushToast({
                tone: 'info',
                title: 'Draft saved locally — not published',
              })
            }
          >
            Save Draft
          </Button>
        </Card>
      ) : null}

      {tab === 'categories' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {investmentCategories.map((cat) => (
            <Card
              key={cat}
              className="flex items-center justify-between border-l-2"
              style={{ borderLeftColor: assetCategoryColors[cat] }}
            >
              <span className="flex items-center gap-2 font-semibold">
                <span
                  className="h-2 w-2 rounded-full"
                  aria-hidden="true"
                  style={{ background: assetCategoryColors[cat] }}
                />
                {cat}
              </span>
              <Badge tone="neutral">Defined</Badge>
            </Card>
          ))}
        </div>
      ) : null}

      {tab === 'learning' ? (
        <div className="grid gap-4 md:grid-cols-3">
          {learningModules.map((mod) => (
            <Card key={mod.id}>
              <Badge>{mod.level}</Badge>
              <h2 className="mt-2 text-base font-semibold">{mod.title}</h2>
              <p className="mt-1 text-xs text-text-muted">{mod.summary}</p>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function AdminSupportPage() {
  type SupportTicket = Database['public']['Tables']['support_tickets']['Row']
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [statusFilter, setStatusFilter] = useState<
    'all' | SupportTicket['status']
  >('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadTickets() {
      const client = getSupabaseClient()
      if (!client) {
        if (active) {
          setError('Support data is unavailable until Supabase is configured.')
          setLoading(false)
        }
        return
      }
      const { data, error: queryError } = await client
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false })
      if (!active) return
      if (queryError) setError('Support tickets could not be loaded.')
      else setTickets(data ?? [])
      setLoading(false)
    }
    void loadTickets()
    return () => {
      active = false
    }
  }, [])

  async function updateTicket(
    id: string,
    changes: Database['public']['Tables']['support_tickets']['Update'],
  ) {
    const client = getSupabaseClient()
    if (!client) return
    setSavingId(id)
    setError(null)
    const { data, error: updateError } = await client
      .from('support_tickets')
      .update(changes)
      .eq('id', id)
      .select('*')
      .single()
    if (updateError) setError('Ticket update could not be saved.')
    else if (data)
      setTickets((current) =>
        current.map((ticket) => (ticket.id === id ? data : ticket)),
      )
    setSavingId(null)
  }

  const visibleTickets = tickets.filter(
    (ticket) => statusFilter === 'all' || ticket.status === statusFilter,
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Operations desk</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Support Tickets
        </h1>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-text-muted">
            Customer enquiries only. Manual EFT deposits, withdrawals, and POP
            records are handled in{' '}
            <Link
              className="text-primary hover:underline"
              to="/admin/transfers"
            >
              EFT Approvals
            </Link>
            . No financial balances are editable here.
          </p>
          {error ? (
            <p className="mt-2 text-sm text-negative" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <SelectField
          label="Status filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as typeof statusFilter)
          }
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'open', label: 'Open' },
            { value: 'in_progress', label: 'In progress' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      </div>
      {loading ? (
        <Card>
          <p className="text-sm text-text-muted">Loading support tickets...</p>
        </Card>
      ) : visibleTickets.length === 0 ? (
        <EmptyState
          title="No support tickets"
          description="No tickets match the selected status filter."
        />
      ) : (
        <div className="grid gap-4">
          {visibleTickets.map((ticket) => (
            <Card key={ticket.id} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    {ticket.email}
                  </p>
                  <p className="text-xs text-text-muted">
                    {new Date(ticket.created_at).toLocaleString('en-ZA')} ·{' '}
                    {ticket.source}
                  </p>
                </div>
                <Badge
                  tone={
                    ticket.status === 'open'
                      ? 'warning'
                      : ticket.status === 'resolved' ||
                          ticket.status === 'closed'
                        ? 'positive'
                        : 'neutral'
                  }
                >
                  {ticket.status.replace('_', ' ')}
                </Badge>
              </div>
              <p className="whitespace-pre-wrap text-sm text-text-muted">
                {ticket.message}
              </p>
              <div className="grid gap-3 md:grid-cols-[14rem_1fr_auto] md:items-end">
                <SelectField
                  label="Status"
                  value={ticket.status}
                  disabled={savingId === ticket.id}
                  onChange={(event) =>
                    void updateTicket(ticket.id, {
                      status: event.target.value as SupportTicket['status'],
                    })
                  }
                  options={[
                    { value: 'open', label: 'Open' },
                    { value: 'in_progress', label: 'In progress' },
                    { value: 'resolved', label: 'Resolved' },
                    { value: 'closed', label: 'Closed' },
                  ]}
                />
                <label className="flex flex-col gap-1 text-left text-sm font-semibold text-on-surface">
                  Internal notes
                  <textarea
                    className="min-h-10 rounded-md border border-white/12 bg-panel px-3 py-2 font-normal outline-none focus:border-primary-container"
                    defaultValue={ticket.admin_notes ?? ''}
                    maxLength={4000}
                    id={`admin-notes-${ticket.id}`}
                  />
                </label>
                <Button
                  variant="secondary"
                  disabled={savingId === ticket.id}
                  onClick={() => {
                    const field = document.getElementById(
                      `admin-notes-${ticket.id}`,
                    )
                    void updateTicket(ticket.id, {
                      admin_notes:
                        field instanceof HTMLTextAreaElement
                          ? field.value
                          : null,
                    })
                  }}
                >
                  Save notes
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export function AdminSecurityPage() {
  const { pushToast } = useToast()
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('compliance_reviewer')
  const [confirmInvite, setConfirmInvite] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">
          RBAC &amp; audit · read-only logs
        </p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Administrator Security &amp; RBAC
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Frontend role checks are presentation safeguards only. Production
          authorisation must be enforced server-side.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">
            Invite Administrator (Preview)
          </h2>
          <TextField
            label="Operator email"
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="operator@globaltradehyperliquid.com"
          />
          <SelectField
            label="Role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            options={[
              {
                value: 'compliance_reviewer',
                label: 'Compliance Reviewer (KYC)',
              },
              {
                value: 'finance_observer',
                label: 'Finance Observer (Read-only)',
              },
              { value: 'super_admin', label: 'Super Administrator' },
            ]}
          />
          <Button
            className="w-fit"
            disabled={!inviteEmail.includes('@')}
            onClick={() => setConfirmInvite(true)}
          >
            Preview Invitation
          </Button>
        </Card>

        <Card className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Role Permissions Matrix</h2>
          <ul className="mt-2 space-y-2 text-xs text-text-muted">
            <li>
              • Compliance Reviewer: View KYC queue, approve/reject with logged
              reason.
            </li>
            <li>
              • Finance Observer: View transaction monitoring and export reports
              (no balance edits).
            </li>
            <li>
              • Super Administrator: Manage RBAC, execution infrastructure, and
              payment slots (no arbitrary balance edits).
            </li>
          </ul>
        </Card>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-text-primary">
          Read-Only Audit Log
        </h2>
        <EmptyState
          title="Audit log unavailable"
          description="Operator audit trails cannot be queried until backend authentication and logging are connected."
        />
      </section>

      <ConfirmDialog
        open={confirmInvite}
        onClose={() => setConfirmInvite(false)}
        title="Confirm Administrator Invitation"
        message={`Preview invitation to ${inviteEmail} with role ${inviteRole}? Backend identity service is not connected.`}
        confirmLabel="Acknowledge Preview"
        onConfirm={() => {
          setInviteEmail('')
          pushToast({ tone: 'info', title: 'Invitation preview acknowledged' })
        }}
      />
    </div>
  )
}

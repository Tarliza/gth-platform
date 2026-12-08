import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { ConfirmDialog } from '../../components/ui/Dialog'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SelectField } from '../../components/ui/SelectField'
import { Tabs } from '../../components/ui/Tabs'
import { TextField } from '../../components/ui/TextField'
import { useToast } from '../../components/ui/useToast'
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
          { id: 'notifications', label: 'Notifications' },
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
                title: 'Draft saved locally (preview)',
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

      {tab === 'notifications' ? (
        <Card className="flex max-w-xl flex-col gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              Notification settings (Preview)
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Changes are local to this screen; no customer notifications are
              sent.
            </p>
          </div>
          <Checkbox label="Maintenance window banners" defaultChecked />
          <Checkbox label="KYC status update emails" defaultChecked />
        </Card>
      ) : null}
    </div>
  )
}

export function AdminSupportPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="label-micro text-secondary">Operations desk</p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          Support Tickets
        </h1>
      </div>

      <EmptyState
        title="Support data unavailable"
        description="Customer support tickets and live chat escalations cannot be queried until the backend support service is connected."
      />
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
              • Super Administrator: Manage RBAC, broker slots, and payment
              slots (no arbitrary balance edits).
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

import { useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog, Dialog } from '../../components/ui/Dialog'
import { EmptyState } from '../../components/ui/FeedbackStates'
import { SelectField } from '../../components/ui/SelectField'
import { TextField } from '../../components/ui/TextField'
import { useToast } from '../../components/ui/useToast'

export function AdminBrokersPage() {
  const { pushToast } = useToast()
  const [configOpen, setConfigOpen] = useState(false)
  const [envChoice, setEnvChoice] = useState<'Sandbox' | 'Production (locked)'>(
    'Sandbox',
  )
  const [maskedKey, setMaskedKey] = useState('')
  const [confirmProd, setConfirmProd] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">
            Modular execution architecture
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Broker Management
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Broker integration pending. No real broker has been selected or
            connected yet.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setConfigOpen(true)}>
          Preview adapter configuration
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-t-2 border-t-electric-blue">
          <p className="label-micro text-text-muted">Broker connection</p>
          <p className="mt-2 text-2xl font-bold text-warning">Not connected</p>
        </Card>
        <Card className="border-t-2 border-t-brand-violet">
          <p className="label-micro text-text-muted">Integration environment</p>
          <p className="mt-2 text-2xl font-bold text-on-surface">
            Not configured
          </p>
        </Card>
        <Card className="border-t-2 border-t-negative">
          <p className="label-micro text-text-muted">Production Activation</p>
          <p className="mt-2 text-2xl font-bold text-negative">Locked</p>
        </Card>
      </div>

      <EmptyState
        title="Broker integration pending"
        description="Client-approved licensed broker details and API credentials will be configured here during the broker integration phase. No broker is selected on the client's behalf."
        action={
          <Button variant="secondary" onClick={() => setConfigOpen(true)}>
            Preview broker configuration form
          </Button>
        }
      />

      <Dialog
        open={configOpen}
        onClose={() => {
          setConfigOpen(false)
          setMaskedKey('')
        }}
        title="Broker Adapter Configuration (Preview)"
        description="Credential fields are masked and discarded on close. No external API calls are made."
      >
        <div className="flex flex-col gap-4">
          <SelectField
            label="Environment"
            value={envChoice}
            onChange={(e) =>
              setEnvChoice(e.target.value as 'Sandbox' | 'Production (locked)')
            }
            options={[
              { value: 'Sandbox', label: 'Sandbox' },
              {
                value: 'Production (locked)',
                label: 'Production (Locked — Approval Required)',
              },
            ]}
          />
          <TextField
            label="API Key (Masked, not stored)"
            type="password"
            value={maskedKey}
            onChange={(e) => setMaskedKey(e.target.value)}
            placeholder="••••••••••••••••"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled>
              Connection test unavailable
            </Button>
            <Button onClick={() => setConfirmProd(true)}>
              Review production requirements
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmProd}
        onClose={() => setConfirmProd(false)}
        title="Production Activation Locked"
        message="Production broker activation requires verified licensing, backend secrets management, and compliance approval."
        confirmLabel="Acknowledge"
        onConfirm={() =>
          pushToast({ tone: 'info', title: 'Production remains locked' })
        }
      />
    </div>
  )
}

export function AdminPaymentsPage() {
  const [configOpen, setConfigOpen] = useState(false)
  const [maskedSecret, setMaskedSecret] = useState('')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">
            Modular payment architecture
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Payment Provider Management
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Payment services unavailable. No payment provider is selected or
            connected yet.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setConfigOpen(true)}>
          Preview gateway configuration
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-t-2 border-t-brand-cyan">
          <p className="label-micro text-text-muted">Gateway connection</p>
          <p className="mt-2 text-2xl font-bold text-warning">Not connected</p>
        </Card>
        <Card className="border-t-2 border-t-electric-blue">
          <p className="label-micro text-text-muted">Supported Currencies</p>
          <p className="mt-2 text-2xl font-bold text-on-surface">
            ZAR / USD (Planned)
          </p>
        </Card>
        <Card className="border-t-2 border-t-warning">
          <p className="label-micro text-text-muted">Webhook Monitoring</p>
          <div className="mt-2">
            <Badge tone="warning">Unavailable</Badge>
          </div>
        </Card>
      </div>

      <EmptyState
        title="Payment services unavailable"
        description="Payment gateway registration, webhook verification, and deposit/withdrawal settlement await backend and provider onboarding."
        action={
          <Button variant="secondary" onClick={() => setConfigOpen(true)}>
            Preview gateway configuration form
          </Button>
        }
      />

      <Dialog
        open={configOpen}
        onClose={() => {
          setConfigOpen(false)
          setMaskedSecret('')
        }}
        title="Payment Gateway Configuration (Preview)"
        description="Credentials are masked and not persisted. Webhook monitoring awaits backend URLs."
      >
        <div className="flex flex-col gap-4">
          <TextField
            label="Merchant Secret (Masked, not stored)"
            type="password"
            value={maskedSecret}
            onChange={(e) => setMaskedSecret(e.target.value)}
            placeholder="••••••••••••••••"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled>
              Sandbox check unavailable
            </Button>
            <Button disabled>Production Locked</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

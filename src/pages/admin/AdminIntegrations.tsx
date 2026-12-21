import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Dialog } from '../../components/ui/Dialog'
import { routes } from '../../config/routes'

export function AdminBrokersPage() {
  const [schemaOpen, setSchemaOpen] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-micro text-secondary">Platform integrations</p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Market Feed Readiness
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Read-only readiness view for GTH&apos;s live market-data feed.
            Manual EFT and POP approvals remain in the dedicated EFT queue;
            automated gateway and broker integrations are separate concerns.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setSchemaOpen(true)}>
          View adapter/schema preview
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-t-2 border-t-warning">
          <p className="label-micro text-text-muted">Feed connection</p>
          <p className="mt-2 text-2xl font-bold text-warning">
            Pending activation
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Client market-data API purchase and activation required.
          </p>
        </Card>
        <Card className="border-t-2 border-t-brand-violet">
          <p className="label-micro text-text-muted">Symbol / quote source</p>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            Schema pending
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Provider symbols, currency, precision, and timestamps await feed
            configuration.
          </p>
        </Card>
        <Card className="border-t-2 border-t-electric-blue">
          <p className="label-micro text-text-muted">Adapter state</p>
          <div className="mt-2">
            <Badge tone="neutral">Read-only preview</Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            No credentials are accepted, stored, or tested in this portal.
          </p>
        </Card>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-text-primary">
          Feed contract
        </h2>
        <p className="text-sm text-text-muted">
          The pending adapter will expose verified quote snapshots and
          historical candles only after the client API is activated. Until then,
          no live price or execution claim is made here.
        </p>
        <div className="grid gap-2 text-sm sm:grid-cols-3">
          <div className="bg-panel-raised p-3">
            <span className="label-micro text-text-muted">Quotes</span>
            <p className="mt-1">Symbol, bid/ask, last price, currency</p>
          </div>
          <div className="bg-panel-raised p-3">
            <span className="label-micro text-text-muted">History</span>
            <p className="mt-1">UTC timestamped OHLCV candles</p>
          </div>
          <div className="bg-panel-raised p-3">
            <span className="label-micro text-text-muted">Controls</span>
            <p className="mt-1">Read-only status and schema inspection</p>
          </div>
        </div>
        <p className="text-sm text-text-muted">
          Manual deposits, withdrawals, and POP review are not handled by an
          automated gateway surface. See{' '}
          <Link
            className="text-primary hover:underline"
            to={routes.admin.transfers}
          >
            EFT Approvals
          </Link>
          .
        </p>
      </Card>

      <Dialog
        open={schemaOpen}
        onClose={() => setSchemaOpen(false)}
        title="Market feed adapter/schema preview"
        description="Read-only interface preview. No provider credentials or network calls are made."
      >
        <div className="flex flex-col gap-3 text-sm text-text-muted">
          <pre className="overflow-x-auto bg-panel-raised p-4 text-xs text-on-surface">{`{
  "symbol": "string",
  "quote": { "price": "number", "currency": "string" },
  "timestamp": "UTC ISO-8601",
  "source": "client-approved feed"
}`}</pre>
          <p>
            Adapter activation remains pending the client market-data API
            purchase and configuration.
          </p>
        </div>
      </Dialog>
    </div>
  )
}

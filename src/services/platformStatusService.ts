import type { PlatformStatusService } from '../types/services'

export const platformStatusService: PlatformStatusService = {
  describeIntegrations() {
    return [
      {
        name: 'Market data API',
        configured: false,
        note: 'Not connected. Quotes are fictional fixtures.',
      },
      {
        name: 'Execution infrastructure',
        configured: false,
        note: "Not connected. The brokerage's execution systems and required technical credentials are not configured.",
      },
      {
        name: 'Payment gateways',
        configured: false,
        note: 'Not configured. Deposits and withdrawals are disabled.',
      },
    ]
  },
}

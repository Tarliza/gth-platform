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
        name: 'Broker connectivity',
        configured: false,
        note: 'Not configured. No broker credentials are stored.',
      },
      {
        name: 'Payment gateways',
        configured: false,
        note: 'Not configured. Deposits and withdrawals are disabled.',
      },
    ]
  },
}

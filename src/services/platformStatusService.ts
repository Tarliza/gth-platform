import { appEnvironment } from '../config/env'
import type { PlatformStatusService } from '../types/services'

export const platformStatusService: PlatformStatusService = {
  describeIntegrations() {
    return [
      {
        name: 'Market data API',
        configured: appEnvironment.apiBaseUrl.length > 0,
        note: 'Interface only. Quotes are fictional fixtures.',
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
      {
        name: 'Identity document collection',
        configured: false,
        note: 'Not implemented. This frontend does not accept identity files.',
      },
    ]
  },
}

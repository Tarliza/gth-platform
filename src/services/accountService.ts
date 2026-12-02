import { fictionalAccounts } from '../mock/accounts'
import { appEnvironment } from '../config/env'
import type { AccountService } from '../types/services'

export const accountService: AccountService = {
  async getSnapshot(mode) {
    const snapshot = fictionalAccounts[mode]
    if (mode === 'live' && !appEnvironment.liveTradingEnabled) {
      return {
        ...snapshot,
        tradingEnabled: false,
        displayBalanceLabel: 'Unavailable — live funding disabled',
        zarBalanceLabel: 'Unavailable — live backend not connected',
        usdBalanceLabel: 'Unavailable — live backend not connected',
      }
    }
    return {
      ...snapshot,
      tradingEnabled: false,
    }
  },
}

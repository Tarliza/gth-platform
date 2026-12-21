import { simulatedAccounts } from '../mock/accounts'
import type { AccountService } from '../types/services'

export const accountService: AccountService = {
  async getSnapshot(mode) {
    return {
      ...simulatedAccounts[mode],
      tradingEnabled: false,
      balanceSource: mode === 'demo' ? 'demo' : 'ledger',
    }
  },
}

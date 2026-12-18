import { fictionalAccounts } from '../mock/accounts'
import type { AccountService } from '../types/services'

export const accountService: AccountService = {
  async getSnapshot(mode) {
    return {
      ...fictionalAccounts[mode],
      tradingEnabled: false,
      balanceSource: 'demo',
    }
  },
}

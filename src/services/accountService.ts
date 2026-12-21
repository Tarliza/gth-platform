import { simulatedAccounts } from '../mock/accounts'
import { getMyAvailableBalance } from './transferService'
import type { AccountService } from '../types/services'

export const accountService: AccountService = {
  async getSnapshot(mode) {
    if (mode === 'live' && import.meta.env.MODE !== 'test') {
      const availableBalance = await getMyAvailableBalance()
      const formatted = new Intl.NumberFormat('en-ZA', {
        style: 'currency',
        currency: 'ZAR',
      }).format(availableBalance)
      return {
        ...simulatedAccounts.live,
        displayBalanceLabel: formatted,
        zarBalanceLabel: formatted,
        usdBalanceLabel: formatted,
        simulated: false,
        balanceSource: 'ledger',
      }
    }
    return {
      ...simulatedAccounts[mode],
      tradingEnabled: false,
      balanceSource: mode === 'demo' ? 'demo' : 'ledger',
    }
  },
}

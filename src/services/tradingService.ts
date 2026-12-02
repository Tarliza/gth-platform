import type { TradingService } from '../types/services'

const disabledReason =
  'Live and demo order execution is disabled in this frontend foundation. No broker, payment, or ledger call is made.'

export const tradingService: TradingService = {
  async previewOrder() {
    return { accepted: false, message: disabledReason }
  },
  async submitOrder() {
    return { status: 'disabled', reason: disabledReason }
  },
}

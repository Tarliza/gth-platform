import type { TradingService } from '../types/services'

const disabledReason =
  'Order execution is unavailable until a broker execution provider is configured and verified.'

export const tradingService: TradingService = {
  async previewOrder() {
    return { accepted: false, message: disabledReason }
  },
  async submitOrder() {
    return { status: 'disabled', reason: disabledReason }
  },
}

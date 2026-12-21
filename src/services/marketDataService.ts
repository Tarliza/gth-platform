import { simulatedQuotes } from '../mock/markets'
import type { MarketDataService } from '../types/services'

export const marketDataService: MarketDataService = {
  async listQuotes() {
    return simulatedQuotes
  },
  async getQuote(symbol: string) {
    return simulatedQuotes.find((quote) => quote.symbol === symbol)
  },
}

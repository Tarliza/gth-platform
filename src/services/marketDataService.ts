import { fictionalQuotes } from '../mock/markets'
import type { MarketDataService } from '../types/services'

export const marketDataService: MarketDataService = {
  async listQuotes() {
    return fictionalQuotes
  },
  async getQuote(symbol: string) {
    return fictionalQuotes.find((quote) => quote.symbol === symbol)
  },
}

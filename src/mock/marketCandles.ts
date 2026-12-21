import { simulatedQuotes } from './markets'
import type { MarketCandle } from '../types/domain'

export const simulatedCandleDisclosure =
  'Synthetic demo OHLCV fixture Â· simulated data, not a market feed.'

const DAY_MS = 24 * 60 * 60 * 1000
const FIXTURE_DAYS = 365
const FIXTURE_END = Date.UTC(2025, 11, 31)

function createSyntheticCandles(price: number, seed: number): MarketCandle[] {
  const startPrice = price * (0.9 + (seed % 4) * 0.02)
  let previousClose = startPrice

  return Array.from({ length: FIXTURE_DAYS }, (_, index) => {
    const progress = index / (FIXTURE_DAYS - 1)
    const envelope = Math.sin(Math.PI * progress)
    const cycle =
      Math.sin((index + seed) * (Math.PI / 23)) * 0.008 +
      Math.cos((index + seed) * (Math.PI / 41)) * 0.004
    const close =
      index === FIXTURE_DAYS - 1
        ? price
        : startPrice +
          (price - startPrice) * progress +
          price * cycle * envelope
    const open = previousClose
    const spread = price * (0.001 + Math.abs(Math.sin(index + seed)) * 0.0015)
    const volume = 800 + (((seed + 1) * 733 + index * 379) % 12000)
    previousClose = close

    return {
      timestamp: FIXTURE_END - (FIXTURE_DAYS - index - 1) * DAY_MS,
      open,
      high: Math.max(open, close) + spread,
      low: Math.min(open, close) - spread,
      close,
      volume,
    }
  })
}

export const simulatedMarketCandles: Record<string, MarketCandle[]> = {}

for (const [index, quote] of simulatedQuotes.entries()) {
  simulatedMarketCandles[quote.symbol] = createSyntheticCandles(
    quote.numericPrice,
    index + quote.symbol.length,
  )
}

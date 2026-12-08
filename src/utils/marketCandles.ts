import type { MarketCandle } from '../types/domain'

export function isValidMarketCandles(
  candles: readonly MarketCandle[],
): boolean {
  if (candles.length === 0) return false

  return candles.every((candle, index) => {
    const values = [
      candle.timestamp,
      candle.open,
      candle.high,
      candle.low,
      candle.close,
    ]
    const validValues = values.every(Number.isFinite)
    const validVolume =
      candle.volume === undefined ||
      (Number.isFinite(candle.volume) && candle.volume >= 0)
    const previous = candles[index - 1]

    return (
      validValues &&
      validVolume &&
      candle.timestamp >= 0 &&
      candle.open > 0 &&
      candle.high > 0 &&
      candle.low > 0 &&
      candle.close > 0 &&
      candle.high >= Math.max(candle.open, candle.close) &&
      candle.low <= Math.min(candle.open, candle.close) &&
      candle.high >= candle.low &&
      (!previous || candle.timestamp > previous.timestamp)
    )
  })
}

function assertValidInput(
  candles: readonly MarketCandle[],
  period?: number,
): void {
  if (!isValidMarketCandles(candles)) {
    throw new RangeError('Market candles must be valid and chronological.')
  }
  if (period !== undefined && (!Number.isInteger(period) || period < 1)) {
    throw new RangeError('Indicator period must be a positive integer.')
  }
}

export function calculateHeikinAshi(
  candles: readonly MarketCandle[],
): MarketCandle[] {
  assertValidInput(candles)

  const transformed: MarketCandle[] = []
  for (const [index, candle] of candles.entries()) {
    const close = (candle.open + candle.high + candle.low + candle.close) / 4
    const open =
      index === 0
        ? (candle.open + candle.close) / 2
        : (transformed[index - 1].open + transformed[index - 1].close) / 2
    transformed.push({
      timestamp: candle.timestamp,
      open,
      high: Math.max(candle.high, open, close),
      low: Math.min(candle.low, open, close),
      close,
      volume: candle.volume,
    })
  }
  return transformed
}

export function calculateSimpleMovingAverage(
  candles: readonly MarketCandle[],
  period: number,
): Array<number | null> {
  assertValidInput(candles, period)
  const result: Array<number | null> = Array(candles.length).fill(null)
  let sum = 0

  for (let index = 0; index < candles.length; index += 1) {
    sum += candles[index].close
    if (index >= period) sum -= candles[index - period].close
    if (index >= period - 1) result[index] = sum / period
  }

  return result
}

export function calculateExponentialMovingAverage(
  candles: readonly MarketCandle[],
  period: number,
): Array<number | null> {
  assertValidInput(candles, period)
  const result: Array<number | null> = Array(candles.length).fill(null)
  if (candles.length < period) return result

  const initialAverage =
    candles.slice(0, period).reduce((sum, candle) => sum + candle.close, 0) /
    period
  result[period - 1] = initialAverage
  const smoothing = 2 / (period + 1)

  for (let index = period; index < candles.length; index += 1) {
    const previous = result[index - 1]
    if (previous !== null) {
      result[index] = previous + smoothing * (candles[index].close - previous)
    }
  }

  return result
}

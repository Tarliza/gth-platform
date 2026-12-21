import { describe, expect, it } from 'vitest'
import {
  simulatedCandleDisclosure,
  simulatedMarketCandles,
} from '../mock/marketCandles'
import type { MarketCandle } from '../types/domain'
import {
  calculateExponentialMovingAverage,
  calculateHeikinAshi,
  calculateSimpleMovingAverage,
  isValidMarketCandles,
} from '../utils/marketCandles'

const candles: MarketCandle[] = [
  {
    timestamp: 1_000,
    open: 10,
    high: 14,
    low: 8,
    close: 12,
    volume: 100,
  },
  {
    timestamp: 2_000,
    open: 12,
    high: 16,
    low: 11,
    close: 15,
    volume: 200,
  },
  {
    timestamp: 3_000,
    open: 15,
    high: 18,
    low: 14,
    close: 17,
    volume: 300,
  },
  {
    timestamp: 4_000,
    open: 17,
    high: 19,
    low: 15,
    close: 16,
    volume: 400,
  },
]

describe('market candle data and indicators', () => {
  it('validates OHLC bounds, optional volume, and chronological ordering', () => {
    expect(isValidMarketCandles(candles)).toBe(true)
    expect(
      isValidMarketCandles([{ ...candles[0], high: 11 }, candles[1]]),
    ).toBe(false)
    expect(isValidMarketCandles([candles[1], candles[0]])).toBe(false)
    expect(isValidMarketCandles([{ ...candles[0], volume: -1 }])).toBe(false)
  })

  it('calculates Heikin-Ashi recursively from prior transformed values', () => {
    const result = calculateHeikinAshi(candles.slice(0, 2))
    expect(result[0]).toMatchObject({
      open: 11,
      high: 14,
      low: 8,
      close: 11,
      volume: 100,
    })
    expect(result[1]).toMatchObject({
      open: 11,
      high: 16,
      low: 11,
      close: 13.5,
      volume: 200,
    })
  })

  it('calculates moving averages from closes and leaves the warm-up period empty', () => {
    const sma = calculateSimpleMovingAverage(candles, 3)
    const ema = calculateExponentialMovingAverage(candles, 3)
    expect(sma.slice(0, 2)).toEqual([null, null])
    expect(sma[2]).toBeCloseTo(44 / 3)
    expect(sma[3]).toBe(16)
    expect(ema.slice(0, 2)).toEqual([null, null])
    expect(ema[2]).toBeCloseTo(44 / 3)
    expect(ema[3]).toBeCloseTo(46 / 3)
  })

  it('rejects invalid indicator periods and labels synthetic demo fixtures', () => {
    expect(() => calculateSimpleMovingAverage(candles, 0)).toThrow(RangeError)
    expect(simulatedMarketCandles['BTC/USD']).toHaveLength(365)
    expect(isValidMarketCandles(simulatedMarketCandles['BTC/USD'])).toBe(true)
    expect(simulatedCandleDisclosure).toContain('simulated')
  })
})

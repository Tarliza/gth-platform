import { Activity, BarChart3, ChartArea, CandlestickChart } from 'lucide-react'
import { useMemo, useState, type KeyboardEvent } from 'react'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  usePlotArea,
  useXAxisScale,
  useYAxisScale,
} from 'recharts'
import type { MarketCandle } from '../../types/domain'
import {
  calculateExponentialMovingAverage,
  calculateHeikinAshi,
  calculateSimpleMovingAverage,
  isValidMarketCandles,
} from '../../utils/marketCandles'

const timeframes = [
  { id: '1D', duration: 1 },
  { id: '1W', duration: 7 },
  { id: '1M', duration: 30 },
  { id: '3M', duration: 90 },
  { id: '1Y', duration: 365 },
] as const

const chartTypes = [
  { id: 'candles', label: 'Candles', Icon: CandlestickChart },
  { id: 'line', label: 'Line', Icon: Activity },
  { id: 'area', label: 'Area', Icon: ChartArea },
  { id: 'ohlc', label: 'OHLC', Icon: BarChart3 },
  { id: 'heikin-ashi', label: 'Heikin-Ashi', Icon: CandlestickChart },
] as const

type ChartType = (typeof chartTypes)[number]['id']
type Timeframe = (typeof timeframes)[number]['id']
type ChartCandle = MarketCandle & {
  sma20: number | null
  ema50: number | null
}

const indicatorLabels: Record<string, string> = {
  open: 'Open',
  high: 'High',
  low: 'Low',
  close: 'Close',
  volume: 'Volume',
  sma20: 'SMA (20)',
  ema50: 'EMA (50)',
}

function formatPrice(value: number, currency: string): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

function CandleGlyphs({
  candles,
  chartType,
}: {
  candles: readonly MarketCandle[]
  chartType: 'candles' | 'ohlc' | 'heikin-ashi'
}) {
  const xScale = useXAxisScale('time')
  const yScale = useYAxisScale('price')
  const plot = usePlotArea()

  if (!xScale || !yScale || !plot) return null
  const intervalWidth = plot.width / Math.max(candles.length, 1)
  const glyphWidth = Math.max(1, Math.min(10, intervalWidth * 0.62))

  return (
    <g aria-hidden="true">
      {candles.map((candle) => {
        const x = xScale(candle.timestamp)
        const high = yScale(candle.high)
        const low = yScale(candle.low)
        const open = yScale(candle.open)
        const close = yScale(candle.close)
        if (
          x === undefined ||
          high === undefined ||
          low === undefined ||
          open === undefined ||
          close === undefined
        ) {
          return null
        }

        const rising = candle.close >= candle.open
        const color = rising ? 'var(--color-positive)' : 'var(--color-negative)'
        const bodyTop = Math.min(open, close)
        const bodyHeight = Math.max(1, Math.abs(open - close))

        return (
          <g key={candle.timestamp} data-testid="market-candle">
            <line
              x1={x}
              x2={x}
              y1={high}
              y2={low}
              stroke={color}
              strokeWidth={1}
            />
            {chartType === 'ohlc' ? (
              <>
                <line
                  x1={x - glyphWidth / 2}
                  x2={x}
                  y1={open}
                  y2={open}
                  stroke={color}
                  strokeWidth={1.5}
                />
                <line
                  x1={x}
                  x2={x + glyphWidth / 2}
                  y1={close}
                  y2={close}
                  stroke={color}
                  strokeWidth={1.5}
                />
              </>
            ) : (
              <rect
                x={x - glyphWidth / 2}
                y={bodyTop}
                width={glyphWidth}
                height={bodyHeight}
                fill={color}
                stroke={color}
              />
            )}
          </g>
        )
      })}
    </g>
  )
}

function MarketChart({
  title,
  candles,
  currency,
  dataLabel,
}: {
  title: string
  candles: readonly MarketCandle[]
  currency: string
  dataLabel: string
}) {
  const [chartType, setChartType] = useState<ChartType>('candles')
  const [timeframe, setTimeframe] = useState<Timeframe>('1W')
  const [showVolume, setShowVolume] = useState(true)
  const [showSma, setShowSma] = useState(false)
  const [showEma, setShowEma] = useState(false)
  const [keyboardIndex, setKeyboardIndex] = useState<number | null>(null)

  const hasVolume = candles.every((candle) => candle.volume !== undefined)
  const indicators = useMemo(() => {
    const sma = calculateSimpleMovingAverage(candles, 20)
    const ema = calculateExponentialMovingAverage(candles, 50)
    return new Map(
      candles.map(
        (candle, index) =>
          [candle.timestamp, { sma20: sma[index], ema50: ema[index] }] as const,
      ),
    )
  }, [candles])

  const latestTimestamp = candles[candles.length - 1].timestamp
  const duration = timeframes.find((item) => item.id === timeframe)!.duration
  const cutoff = latestTimestamp - (duration - 1) * 24 * 60 * 60 * 1000
  const visibleCandles = candles.filter((candle) => candle.timestamp >= cutoff)
  const allDisplayCandles =
    chartType === 'heikin-ashi' ? calculateHeikinAshi(candles) : candles
  const displayCandles = allDisplayCandles.filter(
    (candle) => candle.timestamp >= cutoff,
  )
  const chartData: ChartCandle[] = displayCandles.map((candle) => ({
    ...candle,
    ...(indicators.get(candle.timestamp) ?? { sma20: null, ema50: null }),
  }))
  const maxVolume = Math.max(
    ...visibleCandles.map((candle) => candle.volume ?? 0),
  )
  const keyboardCandle =
    keyboardIndex === null ? undefined : chartData[keyboardIndex]
  const renderPrice = (value: number) => formatPrice(value, currency)

  function handleChartKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setKeyboardIndex((index) =>
        index === null ? 0 : Math.min(chartData.length - 1, index + 1),
      )
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setKeyboardIndex((index) =>
        index === null ? chartData.length - 1 : Math.max(0, index - 1),
      )
    }
    if (event.key === 'Escape') setKeyboardIndex(null)
  }

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label={title}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-text-primary">{title}</h2>
          <p className="label-micro mt-1 text-warning">{dataLabel}</p>
        </div>
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Chart type"
        >
          {chartTypes.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={chartType === id}
              onClick={() => {
                setChartType(id)
                setKeyboardIndex(null)
              }}
              className={`gth-button inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 font-label text-xs ${
                chartType === id
                  ? 'bg-secondary-container text-on-secondary'
                  : 'bg-panel-raised text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Chart timeframe"
        >
          {timeframes.map(({ id, duration: days }) => {
            const available =
              candles[0].timestamp <=
              latestTimestamp - (days - 1) * 24 * 60 * 60 * 1000
            return (
              <button
                key={id}
                type="button"
                aria-pressed={timeframe === id}
                disabled={!available}
                onClick={() => {
                  setTimeframe(id)
                  setKeyboardIndex(null)
                }}
                className={`gth-button min-h-8 rounded px-2.5 font-label text-xs ${
                  timeframe === id
                    ? 'bg-action text-on-primary-container'
                    : 'bg-panel-raised text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {id}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={showVolume && hasVolume}
          aria-label="Show volume"
          disabled={!hasVolume}
          onClick={() => setShowVolume((visible) => !visible)}
          className="gth-button inline-flex min-h-8 items-center gap-2 rounded-md px-2 text-xs text-on-surface-variant disabled:cursor-not-allowed disabled:opacity-50"
        >
          Volume
          <span
            aria-hidden="true"
            className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${
              showVolume && hasVolume ? 'bg-action' : 'bg-slate-600'
            }`}
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-cloud-white transition-transform duration-200 ${
                showVolume && hasVolume ? 'translate-x-3.5' : 'translate-x-0.5'
              }`}
            />
          </span>
        </button>
      </div>

      <details className="group rounded-md border border-outline-variant/70 bg-panel/70 px-3 py-2">
        <summary className="cursor-pointer text-xs font-medium text-secondary transition-colors duration-150 hover:text-on-surface">
          Technical indicators
        </summary>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <label className="flex items-center gap-2 text-xs text-on-surface-variant">
            <input
              type="checkbox"
              checked={showSma}
              onChange={(event) => setShowSma(event.target.checked)}
              className="accent-action"
            />
            SMA (20)
          </label>
          <label className="flex items-center gap-2 text-xs text-on-surface-variant">
            <input
              type="checkbox"
              checked={showEma}
              onChange={(event) => setShowEma(event.target.checked)}
              className="accent-action"
            />
            EMA (50)
          </label>
          <span className="text-xs text-text-muted">
            Calculated from candle close values.
          </span>
        </div>
      </details>

      <div
        tabIndex={0}
        role="group"
        aria-label="Market chart. Use the left and right arrow keys to inspect candles; Escape clears selection."
        onKeyDown={handleChartKeyDown}
        className="h-72 min-w-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-action"
        data-chart-type={chartType}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 12, bottom: 4, left: 4 }}
          >
            <CartesianGrid
              stroke="var(--color-outline-variant)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              xAxisId="time"
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(value: number) =>
                new Intl.DateTimeFormat('en-ZA', {
                  month: 'short',
                  day: 'numeric',
                }).format(new Date(value))
              }
              stroke="var(--color-text-muted)"
              fontSize={10}
              minTickGap={24}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              yAxisId="price"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(value: number) =>
                new Intl.NumberFormat('en-ZA', {
                  notation: 'compact',
                  maximumFractionDigits: 2,
                }).format(value)
              }
              stroke="var(--color-text-muted)"
              fontSize={10}
              width={56}
              tickLine={false}
              axisLine={false}
            />
            {hasVolume ? (
              <YAxis
                yAxisId="volume"
                domain={[0, Math.max(maxVolume * 4, 1)]}
                hide
              />
            ) : null}
            {showVolume && hasVolume ? (
              <Bar
                xAxisId="time"
                yAxisId="volume"
                dataKey="volume"
                fill="var(--color-info)"
                fillOpacity={0.28}
                maxBarSize={8}
                isAnimationActive={false}
              />
            ) : null}
            {chartType === 'area' ? (
              <Area
                xAxisId="time"
                yAxisId="price"
                type="monotone"
                dataKey="close"
                stroke="var(--color-action)"
                fill="var(--color-action)"
                fillOpacity={0.13}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ) : chartType === 'line' ? (
              <Line
                xAxisId="time"
                yAxisId="price"
                type="monotone"
                dataKey="close"
                stroke="var(--color-action)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3 }}
                isAnimationActive={false}
              />
            ) : (
              <>
                {(['open', 'high', 'low', 'close'] as const).map((key) => (
                  <Line
                    key={key}
                    xAxisId="time"
                    yAxisId="price"
                    dataKey={key}
                    strokeOpacity={0}
                    dot={false}
                    activeDot={false}
                    isAnimationActive={false}
                  />
                ))}
                <CandleGlyphs candles={chartData} chartType={chartType} />
              </>
            )}
            {showSma ? (
              <Line
                xAxisId="time"
                yAxisId="price"
                dataKey="sma20"
                name="SMA (20)"
                stroke="var(--color-secondary)"
                strokeWidth={1.5}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            ) : null}
            {showEma ? (
              <Line
                xAxisId="time"
                yAxisId="price"
                dataKey="ema50"
                name="EMA (50)"
                stroke="var(--color-info)"
                strokeWidth={1.5}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            ) : null}
            {keyboardCandle ? (
              <ReferenceLine
                xAxisId="time"
                x={keyboardCandle.timestamp}
                stroke="var(--color-secondary)"
                strokeDasharray="3 3"
              />
            ) : null}
            <Tooltip
              axisId="time"
              cursor={{
                stroke: 'var(--color-secondary)',
                strokeDasharray: '4 4',
              }}
              labelFormatter={(value) =>
                new Date(Number(value)).toLocaleString('en-ZA')
              }
              formatter={(value, name) => [
                name === 'volume'
                  ? new Intl.NumberFormat('en-ZA').format(Number(value))
                  : renderPrice(Number(value)),
                indicatorLabels[String(name)] ?? String(name),
              ]}
              contentStyle={{
                background: 'var(--color-panel-raised)',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 8,
                color: 'var(--color-cloud-white)',
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {keyboardCandle ? (
        <p aria-live="polite" className="text-xs text-on-surface-variant">
          {new Date(keyboardCandle.timestamp).toLocaleDateString('en-ZA')} · O{' '}
          {renderPrice(keyboardCandle.open)} · H{' '}
          {renderPrice(keyboardCandle.high)} · L{' '}
          {renderPrice(keyboardCandle.low)} · C{' '}
          {renderPrice(keyboardCandle.close)}
          {keyboardCandle.volume !== undefined
            ? ` · Vol ${new Intl.NumberFormat('en-ZA').format(keyboardCandle.volume)}`
            : ''}
        </p>
      ) : null}
    </section>
  )
}

export function MarketAnalysisChart({
  title,
  candles,
  currency = 'USD',
  dataLabel,
}: {
  title: string
  candles: readonly MarketCandle[]
  currency?: string
  dataLabel: string
}) {
  if (!isValidMarketCandles(candles)) {
    return (
      <div
        role="status"
        className="rounded-md border border-outline-variant bg-panel p-4 text-sm text-text-muted"
      >
        Market candle data is unavailable or invalid.
      </div>
    )
  }

  return (
    <MarketChart
      title={title}
      candles={candles}
      currency={currency}
      dataLabel={dataLabel}
    />
  )
}

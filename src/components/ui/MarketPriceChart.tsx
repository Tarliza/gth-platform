import { useState } from 'react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { classNames } from '../../utils/format'

export interface PricePoint {
  label: string
  value: number
}

const timeframes = ['1D', '1W', '1M', '3M', '1Y'] as const

export function MarketPriceChart({
  title,
  series,
  accentColor = 'var(--color-action)',
}: {
  title: string
  series: PricePoint[]
  accentColor?: string
}) {
  const [timeframe, setTimeframe] = useState<(typeof timeframes)[number]>('1W')
  const supportedTimeframes = ['1D', '1W']
  const data = timeframe === '1D' ? series.slice(-1) : series

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-text-primary">{title}</p>
          <p className="label-micro text-text-muted">
            Illustrative series Â· simulated market data
          </p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Chart timeframe">
          {timeframes.map((tf) => (
            <button
              key={tf}
              type="button"
              disabled={!supportedTimeframes.includes(tf)}
              title={
                supportedTimeframes.includes(tf)
                  ? undefined
                  : 'This illustrative series has no data for that interval.'
              }
              aria-pressed={timeframe === tf}
              onClick={() => setTimeframe(tf)}
              className={classNames(
                'gth-button rounded px-2.5 py-1 font-label text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40',
                timeframe === tf
                  ? 'bg-primary-container font-semibold text-on-primary-container'
                  : 'bg-panel-raised text-on-surface-variant hover:text-on-surface',
              )}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div className="h-56 w-full" aria-label={`${title} illustrative chart`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="gth-market-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accentColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="label"
              stroke="var(--color-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
            <Tooltip
              contentStyle={{
                background: 'var(--color-panel-raised)',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 8,
                color: 'var(--color-cloud-white)',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={accentColor}
              strokeWidth={2}
              dot={data.length === 1 ? { r: 3 } : false}
              isAnimationActive={false}
              fill="url(#gth-market-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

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

const multipliers: Record<(typeof timeframes)[number], number> = {
  '1D': 1,
  '1W': 1.01,
  '1M': 1.03,
  '3M': 0.98,
  '1Y': 1.08,
}

export function MarketPriceChart({
  title,
  series,
  accentColor = '#00e676',
}: {
  title: string
  series: PricePoint[]
  accentColor?: string
}) {
  const [timeframe, setTimeframe] = useState<(typeof timeframes)[number]>('1W')
  const factor = multipliers[timeframe]
  const data = series.map((point, idx) => ({
    label: point.label,
    value: Number(
      (point.value * (factor + (idx % 2 === 0 ? 0.002 : -0.002))).toFixed(2),
    ),
  }))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-text-primary">{title}</p>
          <p className="label-micro text-text-muted">
            Illustrative series · fictional market data
          </p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Chart timeframe">
          {timeframes.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={timeframe === tf}
              onClick={() => setTimeframe(tf)}
              className={classNames(
                'rounded px-2.5 py-1 font-label text-xs font-medium',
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
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
            <Tooltip
              contentStyle={{
                background: '#182029',
                border: '1px solid rgba(0, 230, 118, 0.2)',
                borderRadius: 8,
                color: '#f8fafc',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={accentColor}
              strokeWidth={2}
              fill="url(#gth-market-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

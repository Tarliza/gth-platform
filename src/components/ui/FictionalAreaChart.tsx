import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fictionalSeries } from '../../mock/markets'

export function FictionalAreaChart() {
  return (
    <div className="h-48 w-full" aria-label="Fictional performance chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={fictionalSeries}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="gth-fictitious-blue-fill"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="var(--color-action)"
                stopOpacity={0.3}
              />
              <stop
                offset="100%"
                stopColor="var(--color-action)"
                stopOpacity={0}
              />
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
            stroke="var(--color-action)"
            strokeWidth={2}
            fill="url(#gth-fictitious-blue-fill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

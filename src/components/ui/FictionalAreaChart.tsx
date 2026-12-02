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
            <linearGradient id="gth-emerald" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e676" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#00e676" stopOpacity={0} />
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
            stroke="#00e676"
            strokeWidth={2}
            fill="url(#gth-emerald)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CHART_COLORS,
  axisTick,
  tooltipContentStyle,
  tooltipTextStyle,
} from '@/components/charts/chartTheme'

export interface BarItem {
  key: string
  label: string
  value: number
  color?: string
}

interface BarBreakdownChartProps {
  items: BarItem[]
  valueLabel: string
  // "horizontal" draws upright bars; "vertical" draws bars lying sideways.
  layout?: 'horizontal' | 'vertical'
}

export function BarBreakdownChart({
  items,
  valueLabel,
  layout = 'horizontal',
}: BarBreakdownChartProps) {
  const isSideways = layout === 'vertical'
  const height = isSideways ? Math.max(224, items.length * 44 + 24) : 288

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={items}
          layout={layout}
          margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            horizontal={!isSideways}
            vertical={isSideways}
          />
          {isSideways ? (
            <>
              <XAxis
                type="number"
                allowDecimals={false}
                tick={axisTick}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                width={96}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="label"
                tick={axisTick}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
              />
              <YAxis
                allowDecimals={false}
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                width={32}
              />
            </>
          )}
          <Tooltip
            contentStyle={tooltipContentStyle}
            labelStyle={tooltipTextStyle}
            itemStyle={tooltipTextStyle}
            cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
          />
          <Bar
            dataKey="value"
            name={valueLabel}
            radius={isSideways ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={40}
          >
            {items.map((item) => (
              <Cell key={item.key} fill={item.color ?? CHART_COLORS.primary} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartLegend } from '@/components/charts/ChartLegend'
import {
  axisTick,
  tooltipContentStyle,
  tooltipTextStyle,
} from '@/components/charts/chartTheme'

export interface TrendSeries {
  key: string
  label: string
  color: string
}

interface TrendLineChartProps<T extends object> {
  data: T[]
  xKey: string
  series: TrendSeries[]
}

export function TrendLineChart<T extends object>({
  data,
  xKey,
  series,
}: TrendLineChartProps<T>) {
  return (
    <div className="space-y-3">
      <ChartLegend
        items={series.map((item) => ({
          key: item.key,
          label: item.label,
          color: item.color,
        }))}
      />
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey={xKey}
              tick={axisTick}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={tooltipContentStyle}
              labelStyle={tooltipTextStyle}
              itemStyle={tooltipTextStyle}
              cursor={{ stroke: 'var(--border)' }}
            />
            {series.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
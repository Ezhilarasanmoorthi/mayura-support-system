import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartLegend } from '@/components/charts/ChartLegend'
import {
  tooltipContentStyle,
  tooltipTextStyle,
} from '@/components/charts/chartTheme'

export interface DonutItem {
  key: string
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  items: DonutItem[]
  centerLabel: string
}

export function DonutChart({ items, centerLabel }: DonutChartProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  const drawn = items.filter((item) => item.value > 0)

  return (
    <div className="space-y-4">
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={drawn}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
            >
              {drawn.map((item) => (
                <Cell key={item.key} fill={item.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipContentStyle}
              labelStyle={tooltipTextStyle}
              itemStyle={tooltipTextStyle}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold">{total}</span>
          <span className="text-xs text-muted-foreground">{centerLabel}</span>
        </div>
      </div>
      <ChartLegend items={items} />
    </div>
  )
}
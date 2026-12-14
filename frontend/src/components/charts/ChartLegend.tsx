export interface LegendItem {
  key: string
  label: string
  color: string
  value?: number
}

interface ChartLegendProps {
  items: LegendItem[]
}

export function ChartLegend({ items }: ChartLegendProps) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-2">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-muted-foreground">{item.label}</span>
          {item.value !== undefined && (
            <span className="font-medium">{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
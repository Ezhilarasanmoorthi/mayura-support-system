import type { CSSProperties } from 'react'

// Charts read the app's CSS variables, so they follow the light and dark themes.
export const axisTick = {
  fill: 'var(--muted-foreground)',
  fontSize: 12,
}

export const tooltipContentStyle: CSSProperties = {
  background: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--popover-foreground)',
  fontSize: 12,
}

export const tooltipTextStyle: CSSProperties = {
  color: 'var(--popover-foreground)',
}

export const CHART_COLORS = {
  primary: 'var(--chart-1)',
  success: 'var(--chart-2)',
  warning: 'var(--chart-3)',
  danger: 'var(--chart-5)',
}
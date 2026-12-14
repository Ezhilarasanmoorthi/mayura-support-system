import { NativeSelect } from '@/components/common/NativeSelect'
import { RANGE_LABELS } from '@/utils/reportRange'
import type { ReportRange } from '@/utils/reportRange'

interface RangeSelectProps {
  value: ReportRange
  options: ReportRange[]
  onChange: (value: ReportRange) => void
}

export function RangeSelect({ value, options, onChange }: RangeSelectProps) {
  return (
    <NativeSelect
      aria-label="Date range"
      value={value}
      onChange={(event) => onChange(event.target.value as ReportRange)}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {RANGE_LABELS[option]}
        </option>
      ))}
    </NativeSelect>
  )
}
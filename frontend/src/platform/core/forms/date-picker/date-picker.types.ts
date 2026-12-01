import type { ControlProps } from '@/platform/core/forms/field'

interface Shared {
  /** UAE calendar days, both inside. */
  min?: string
  max?: string
  /** Shortcuts over the month: Today, Tomorrow, Next Monday, or periods for a range. */
  presets?: readonly { label: string; value: string | { from: string; to: string } }[]
  /** Days that already hold something, marked with a dot. */
  busy?: readonly string[]
  /** inline: bare, for a table cell or a toolbar. */
  form?: 'field' | 'inline'
  placeholder?: string
}
/** A UAE calendar day, as "2026-12-03". It never shifts with the device. Text is understood too: "tomorrow", "fri", "next monday", "3 dec". */
export interface DatePickerDayProps extends Shared, ControlProps<string | null> { mode?: 'day' }
/** From a day to a day, both inside. Either end may be open. */
export interface DatePickerRangeProps extends Shared, ControlProps<{ from: string | null; to: string | null }> { mode: 'range' }
/** A day and a time on the UAE clock, as one instant. */
export interface DatePickerMomentProps extends Shared, ControlProps<string | null> { mode: 'moment'; /** Minutes between the times offered. */ step?: number }
export type DatePickerProps = DatePickerDayProps | DatePickerRangeProps | DatePickerMomentProps

import type { ControlProps } from '@/platform/core/forms/field'

interface Shared {
  /** Minutes between the times offered. 15 without one. */
  step?: number
  /** The first and the last time offered, as "09:00" and "21:00". */
  min?: string
  max?: string
  /** Times that cannot be chosen, each with why: "Already booked". */
  taken?: readonly { time: string; why: string }[]
  /** The UAE day it belongs to, so a time outside working hours can say so. */
  day?: string | null
  form?: 'field' | 'inline'
}
/** A time on the UAE clock, always 24 hours, as "14:30". What is typed is understood ("2", "14:30", "2.30pm") and shown as 14:30. */
export interface TimePickerTimeProps extends Shared, ControlProps<string | null> { mode?: 'time' }
/** A start and an end. The end begins after the start and says how long it is. */
export interface TimePickerRangeProps extends Shared, ControlProps<{ from: string | null; to: string | null }> { mode: 'range' }
export type TimePickerProps = TimePickerTimeProps | TimePickerRangeProps

import type { ControlProps } from '@/platform/core/forms/field'

/** When a campaign happens, under the names the server keeps it by. Days are UAE calendar days, as "2026-12-03". */
export interface TimelineAnswer {
  live_from?: string | null
  live_to?: string | null
  /** A day that matters, and its name. */
  key_day?: string | null
  key_day_name?: string | null
  /** When the content should be with the client. */
  content_by?: string | null
  proposal_by?: string | null
  dates_firm?: boolean | null
  /** Other dates, in words. */
  key_dates?: string | null
}
/** Working days until it goes live, as the server counts them by the calendar of the review window. */
export interface WorkingDays { days: number; tight: boolean }
/** When it goes live, the day that matters and its name, and when content should be there. Under them the working days until then, and one calm
 *  line when that is tight. A day before today is refused on its field. Nothing in it is required. */
export interface TimelineFieldProps extends ControlProps<TimelineAnswer> {
  /** full: the step. quick: this month, next month or the days themselves. read: the answer in words. */
  form?: 'full' | 'quick' | 'read'
  /** Of the days as they are saved. null: not counted yet, and no line is drawn. */
  working: WorkingDays | null
  /** The budget is paid every month: "Every month from January 2027". */
  monthly?: boolean
  /** Parts the helper filled and nobody has confirmed. */
  proposed?: readonly (keyof TimelineAnswer)[]
  onConfirm?: (part: keyof TimelineAnswer) => void
}

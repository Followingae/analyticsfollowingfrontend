import type { DateRange, DayPickerProps, Matcher } from 'react-day-picker'

/** Omit, member by member, so the choice between one day, several and a range stays a choice. */
type Each<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
/** A month grid to pick days from. Everything the day picker underneath takes, except what is decided here once:
 *  weeks start on Monday, the caption is a label, nothing is styled in line, and no zone is applied, because a date here is a calendar day (pickerDate, pickerDay).
 *  Two modifiers have a look of their own: weekend (Saturday and Sunday, set here) and busy (a dot under the day, given by the caller). */
export type CalendarProps = Each<DayPickerProps, 'today' | 'weekStartsOn' | 'ISOWeek' | 'broadcastCalendar' | 'captionLayout' | 'styles' | 'style' | 'timeZone'> & {
  /** The day that counts as today, as pickerDate gives it. Required: nothing here asks the device which day it is. */
  today: Date
}
/** From one day to another, both included. Either end may be open while the range is being picked. */
export type CalendarRange = DateRange
/** Which days a rule holds for: a date, a list, a range, before or after a day, days of the week, or a function. */
export type CalendarMatcher = Matcher

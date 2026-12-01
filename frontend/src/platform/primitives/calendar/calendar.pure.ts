/* A calendar day ('2026-12-03') and the date object the picker works with. The picker is given noon of that day on this device and is read back
   by the device's own year, month and day, so no zone, no change of the clocks and no shift to UTC can move a day to its neighbour. */
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/
const two = (n: number): string => String(n).padStart(2, '0')

/** The picker's date of a calendar day. Null when the text is no day that exists: a wrong shape, a month 13, a 31 February. */
export function pickerDate(day: string | null | undefined): Date | null {
  const m = DAY.exec(day ?? '')
  if (m === null) return null
  const y = Number(m[1]), month = Number(m[2]), d = Number(m[3]), date = new Date(y, month - 1, d, 12)
  return date.getFullYear() === y && date.getMonth() === month - 1 && date.getDate() === d ? date : null
}
/** The calendar day a date of the picker stands for. Null for no date and for one that is not a date. */
export function pickerDay(date: Date | null | undefined): string | null {
  if (date === null || date === undefined || Number.isNaN(date.getTime())) return null
  return `${String(date.getFullYear()).padStart(4, '0')}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

import { fromWall } from '@/platform/lib/time.pure'

/** The day every story is told on, as a UAE calendar day. */
export const TODAY = '2026-11-30'
/** Now, in every story: Monday 30 November 2026, 14:05 in the UAE. Nothing in a story reads the device's clock. */
export const NOW: string = fromWall(TODAY, '14:05')
const DAY_MS = 86_400_000
/** The calendar day so many days from the story's day. dayOf(-1) is the Sunday before, dayOf(3) the Thursday after. */
export function dayOf(days: number): string {
  return new Date(Date.parse(`${TODAY}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}
/** An instant so many days from the story's day at a UAE clock time, as the server would send it. */
export const at = (days: number, time: string): string => fromWall(dayOf(days), time)
/** An instant so many minutes from now, as the server would send it. */
export const fromNow = (minutes: number): string => new Date(Date.parse(NOW) + minutes * 60_000).toISOString()

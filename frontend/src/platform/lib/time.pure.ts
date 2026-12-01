/* Dubai is +04:00 all year, so a time is moved by four hours and read in UTC. Nothing here asks the device for its zone or for the time: "now" is always given. */
export type At = string | number | Date
/** A bare date is a calendar day and never shifts. Everything else is an instant; without a zone it is UTC. */
export interface Moment { day: string; ms: number | null }

const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000, DUBAI = 4 * HOUR
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
const STAMP = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/i

const two = (n: number): string => String(n).padStart(2, '0')
const dayOf = (ms: number): string => new Date(ms + DUBAI).toISOString().slice(0, 10)
/** Midnight in UTC of a calendar day, only for counting days and reading their names. NaN for a day that does not exist. */
function midnight(day: string): number {
  const ms = Date.parse(`${day}T00:00:00Z`)
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== day ? NaN : ms
}
/** null: not a time, so nothing is drawn. */
export function moment(at: At | null | undefined): Moment | null {
  if (at === null || at === undefined) return null
  if (typeof at !== 'string') { const ms = Number(at); return Number.isFinite(ms) && Math.abs(ms) < 8.64e15 - DUBAI ? { day: dayOf(ms), ms } : null }
  const t = at.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return Number.isNaN(midnight(t)) ? null : { day: t, ms: null }
  const m = STAMP.exec(t)
  if (!m?.[1] || !m[2] || Number.isNaN(midnight(m[1]))) return null
  const digits = (m[3] ?? 'Z').toUpperCase().replace(':', ''), zone = digits === 'Z' ? 'Z' : `${digits.slice(0, 3)}:${digits.slice(3) || '00'}`
  const ms = Date.parse(`${m[1]}T${m[2]}${zone}`)
  return Number.isNaN(ms) ? null : { day: dayOf(ms), ms }
}
const parts = (day: string) => { const d = new Date(midnight(day)); return { week: DAYS[d.getUTCDay()] ?? '', date: d.getUTCDate(), month: MONTHS[d.getUTCMonth()] ?? '', year: d.getUTCFullYear() } }
const wall = (ms: number): string => { const d = new Date(ms + DUBAI); return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}` }
/** Whole calendar days from one day to another, by the UAE calendar. */
const daysFrom = (a: string, b: string): number => Math.round((midnight(b) - midnight(a)) / DAY)
/** "now" is an instant. A bare date is taken as its first minute in the UAE. */
function nowOf(now: At): { day: string; ms: number } {
  const n = moment(now)
  if (n === null) throw new RangeError('now is not a time')
  return { day: n.day, ms: n.ms ?? midnight(n.day) - DUBAI }
}
const dated = (day: string, today: string): string => { const p = parts(day); return `${p.date} ${p.month.slice(0, 3)}${p.year === parts(today).year ? '' : ` ${p.year}`}` }

/** "14:05". A bare date has no clock. */
export function clock(at: At | null | undefined): string | null { const m = moment(at); return m === null || m.ms === null ? null : wall(m.ms) }
/** "2026-11-30", the UAE calendar day. */
export function dayKey(at: At | null | undefined): string | null { return moment(at)?.day ?? null }
/** now, 4m, 09:30, Yesterday 16:10, Thu 17:00, 23 Nov, 27 Nov 2025. */
export function past(at: At | null | undefined, now: At): string | null {
  const m = moment(at), n = nowOf(now)
  if (m === null) return null
  const ago = daysFrom(m.day, n.day)
  if (m.ms === null) return ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : dated(m.day, n.day)
  const gone = n.ms - m.ms
  if (Math.abs(gone) < MIN) return 'now'
  if (gone > 0 && gone < HOUR) return `${Math.floor(gone / MIN)}m`
  if (ago === 0) return wall(m.ms)
  if (ago === 1) return `Yesterday ${wall(m.ms)}`
  if (Math.abs(ago) < 7) return `${parts(m.day).week.slice(0, 3)} ${wall(m.ms)}`
  return dated(m.day, n.day)
}
export interface Due { text: string; /** Within two hours: drawn in the warn ink. */ soon: boolean }
/** Due in 40m, Due in 3h, Due today 20:00, Due tomorrow 10:00, Due Thu 17:00, Due Sun 13 Dec. null once it passed: the rest is age(). */
export function due(at: At | null | undefined, now: At): Due | null {
  const m = moment(at), n = nowOf(now)
  if (m === null) return null
  const ahead = daysFrom(n.day, m.day), p = parts(m.day), time = m.ms === null ? '' : ` ${wall(m.ms)}`
  const day = ahead === 0 ? `today${time}` : ahead === 1 ? `tomorrow${time}` : ahead < 7 ? `${p.week.slice(0, 3)}${time}` : `${p.week.slice(0, 3)} ${dated(m.day, n.day)}`
  if (m.ms === null) return ahead < 0 ? null : { text: `Due ${day}`, soon: false }
  const left = m.ms - n.ms
  if (left <= 0) return null
  const soon = left <= 2 * HOUR
  if (left <= HOUR - MIN) return { text: `Due in ${Math.ceil(left / MIN)}m`, soon }
  if (left <= 4 * HOUR) return { text: `Due in ${Math.max(1, Math.floor(left / HOUR))}h`, soon }
  return { text: `Due ${day}`, soon }
}
export interface Age { text: string; tone: 'neutral' | 'warn' | 'bad'; /** Today is a word, not a chip. */ chip: boolean; late: boolean }
/** How long it has waited, or how late it is against a promised time, which wins. limit: the days after which it turns warn, then bad. A promised day is kept until its end. */
export function age(since: At | null | undefined, promised: At | null | undefined, now: At, limit: readonly [warn: number, bad: number] = [4, 8]): Age | null {
  const n = nowOf(now), p = moment(promised), s = moment(since)
  if (p !== null) {
    const days = daysFrom(p.day, n.day), over = p.ms === null ? days * DAY : n.ms - p.ms
    if (over > 0) return { text: `${over >= DAY ? `${Math.floor(over / DAY)}d` : over >= HOUR ? `${Math.floor(over / HOUR)}h` : `${Math.max(1, Math.floor(over / MIN))}m`} late`, tone: 'bad', chip: true, late: true }
  }
  if (s === null) return null
  const days = daysFrom(s.day, n.day)
  if (days <= 0) return { text: 'Today', tone: 'neutral', chip: false, late: false }
  return { text: `${days}d`, tone: days >= limit[1] ? 'bad' : days >= limit[0] ? 'warn' : 'neutral', chip: true, late: false }
}
/** How long something has been where it is, in words, for a sentence: "With Talent, 3 days". UAE calendar days, as age counts them.
 *  today, 1 day, 3 days. null when nobody knows since when, and for a time that has not come. */
export function held(since: At | null | undefined, now: At): string | null {
  const s = moment(since)
  if (s === null) return null
  const days = daysFrom(s.day, nowOf(now).day)
  return days < 0 ? null : days === 0 ? 'today' : days === 1 ? '1 day' : `${days} days`
}
/** "Friday 27 November 2026, 16:10 UAE", the tooltip of every time. */
export function full(at: At | null | undefined): string | null {
  const m = moment(at)
  if (m === null) return null
  const p = parts(m.day), day = `${p.week} ${p.date} ${p.month} ${p.year}`
  return m.ms === null ? day : `${day}, ${wall(m.ms)} UAE`
}
/** The divider of a stream: Today, Yesterday, Tomorrow, Monday 23 November, and the year where it differs. */
export function dayLabel(at: At | null | undefined, now: At): string | null {
  const m = moment(at), n = nowOf(now)
  if (m === null) return null
  const ago = daysFrom(m.day, n.day), p = parts(m.day)
  return ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : ago === -1 ? 'Tomorrow' : `${p.week} ${p.date} ${p.month}${p.year === parts(n.day).year ? '' : ` ${p.year}`}`
}
/** A UAE day and a 24-hour clock time to the instant the server stores. A day or a time that does not exist is a mistake of the caller. */
export function fromWall(day: string, time: string): string {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time), base = midnight(day)
  if (!m?.[1] || !m[2] || Number.isNaN(base)) throw new RangeError(`${day} ${time} is not a UAE time`)
  return new Date(base - DUBAI + Number(m[1]) * HOUR + Number(m[2]) * MIN).toISOString()
}
/** Monday to Friday after the first day, up to and including the last, without the holidays. 0 when the last is not later. */
export function workingDays(from: At, to: At, holidays: readonly string[] = []): number {
  const a = moment(from), b = moment(to)
  if (a === null || b === null) throw new RangeError('workingDays needs two days')
  const off = new Set(holidays), end = midnight(b.day)
  let n = 0
  for (let t = midnight(a.day) + DAY; t <= end; t += DAY) { const d = new Date(t); if (d.getUTCDay() % 6 !== 0 && !off.has(d.toISOString().slice(0, 10))) n++ }
  return n
}

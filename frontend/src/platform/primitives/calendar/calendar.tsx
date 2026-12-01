'use client'
import { lazy, Suspense } from 'react'
import type { CalendarProps } from './calendar.types'

const load = () => import('./calendar-grid')
const Grid = lazy(load)
/** Fetches the day picker before it is drawn: on hover or focus of whatever opens it. A fetch that fails here is told by the picker itself when it is drawn. */
export function warmCalendar(): void { load().catch(() => undefined) }

/** The room one month takes, so nothing moves when the grid arrives: a caption, the days of the week and six weeks, seven cells wide. */
const ROOM = 'h-[calc(var(--cell)*8+var(--fp-s2))] w-[calc(var(--cell)*7)]'
/** A month grid to pick a day, several days or a range from. The day picker underneath is a chunk of its own, loaded when the first calendar is drawn. */
export function Calendar(props: CalendarProps) {
  const months = Array.from({ length: Math.max(1, props.numberOfMonths ?? 1) }, (_, i) => i)
  return (
    <Suspense fallback={<div aria-busy="true" className="flex w-fit max-w-full flex-wrap gap-s5 [--cell:36px] coarse:[--cell:min(44px,12.5vw)]">{months.map((i) => <div key={i} className={ROOM} />)}</div>}>
      <Grid {...props} />
    </Suspense>
  )
}

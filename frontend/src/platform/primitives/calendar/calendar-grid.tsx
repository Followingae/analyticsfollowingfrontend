'use client'
import { DayPicker } from 'react-day-picker'
import { Glyph } from '@/platform/icons/glyph'
import { cn } from '@/platform/lib/cn'
import type { CalendarProps } from './calendar.types'

/** Saturday and Sunday. */
const WEEKEND = { dayOfWeek: [0, 6] }
const ARROW = { left: 'chevronLeft', right: 'chevronRight', up: 'chevronUp', down: 'chevronDown' } as const
/** The arrows of the month buttons, drawn with the platform's own glyphs so their stroke matches every other one. */
function Chevron({ orientation = 'left' }: { orientation?: keyof typeof ARROW }) { return <Glyph icon={ARROW[orientation]} /> }

const NAV = 'inline-flex size-(--cell) items-center justify-center rounded-full text-ink-2 state-layer aria-disabled:pointer-events-none aria-disabled:text-ink-3 aria-disabled:opacity-50'
/** Each class goes to the part of that name. A day's state is on its cell, so the button inside is reached from there.
 *  A cell is 36 pixels, and 44 under a finger, less only where seven of them would not fit a narrow phone. */
const LOOK = {
  root: 'relative w-fit max-w-full select-none text-ink [--cell:36px] coarse:[--cell:min(44px,12.5vw)]',
  months: 'relative flex flex-wrap gap-s5',
  month: 'flex flex-col gap-s2',
  month_caption: 'flex h-(--cell) items-center justify-center px-(--cell) text-label',
  nav: 'absolute inset-x-0 top-0 flex h-(--cell) items-center justify-between',
  button_previous: NAV,
  button_next: NAV,
  month_grid: 'border-collapse',
  weekday: 'size-(--cell) p-0 text-caption font-normal text-ink-3',
  week_number: 'size-(--cell) p-0 text-center text-caption tabular-nums text-ink-3',
  day: 'size-(--cell) p-0 text-center',
  day_button: 'relative inline-flex size-(--cell) items-center justify-center rounded-control border border-transparent text-small tabular-nums state-layer focus-visible:z-10 disabled:pointer-events-none',
  today: '[&>button]:border-ink',
  selected: '[&:not(.fp-range-mid)>button]:lime-layer [&:not(.fp-range-mid)>button]:lime-edge [&:not(.fp-range-mid)>button]:font-medium',
  range_start: 'rounded-s-control bg-brand-wash',
  range_middle: 'fp-range-mid bg-brand-wash',
  range_end: 'rounded-e-control bg-brand-wash',
  outside: '[&>button]:text-ink-3',
  disabled: '[&>button]:text-ink-3 [&>button]:opacity-60',
  hidden: 'invisible',
  footer: 'pt-s2 text-small text-ink-2',
} as const
/** The looks of the two modifiers that are named in the contract of this part. A weekend that is selected reads as selected. */
const MARKS = {
  weekend: '[&:not([data-selected])>button]:text-ink-3',
  busy: '[&>button]:after:absolute [&>button]:after:bottom-[4px] [&>button]:after:rounded-full [&>button]:after:border-2 [&>button]:after:border-ink-3',
} as const

/** The day picker with the platform's look. Loaded by calendar.tsx when the first calendar is drawn; only the stories of this folder hold it directly. */
export default function CalendarGrid({ className, classNames, modifiers, modifiersClassNames, components, fixedWeeks = true, ...props }: CalendarProps) {
  // The class of the whole goes last on the root, so whoever draws the calendar has the last word.
  const look = Object.fromEntries(Object.entries(LOOK).map(([part, base]) => [part, cn(base, classNames?.[part as keyof typeof LOOK], part === 'root' ? className : undefined)]))
  return (
    <DayPicker
      weekStartsOn={1}
      fixedWeeks={fixedWeeks}
      classNames={{ ...classNames, ...look }}
      modifiers={{ weekend: WEEKEND, ...modifiers }}
      modifiersClassNames={{ ...MARKS, ...modifiersClassNames }}
      components={{ Chevron, ...components }}
      {...props}
    />
  )
}

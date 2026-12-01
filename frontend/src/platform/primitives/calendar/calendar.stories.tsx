'use client'
import { useState } from 'react'
import { defineStories } from '@/platform/kit/define'
import { TODAY } from '@/platform/kit/fixtures/clock'
import { Calendar } from './calendar'
// The grid is a chunk of its own in the product. Here it is part of the story, so a picture never waits for a file.
import './calendar-grid'
import { pickerDate, pickerDay } from './calendar.pure'
import type { CalendarRange } from './calendar.types'

function at(day: string): Date {
  const date = pickerDate(day)
  if (date === null) throw new Error(`${day} is no calendar day`)
  return date
}
const NOW = at(TODAY), NOVEMBER = at('2026-11-01'), DECEMBER = at('2026-12-01')
const BOX = 'w-fit max-w-full rounded-card border border-line bg-surface p-s3'
const SAID = 'min-h-[1lh] text-small text-ink-2'

/** One day is picked. The month before can be opened, the month after cannot. */
function OneDay() {
  const [day, setDay] = useState<Date | undefined>(DECEMBER)
  return (
    <div className="flex flex-col gap-s3">
      <div className={BOX}><Calendar mode="single" selected={day} onSelect={setDay} today={NOW} defaultMonth={DECEMBER} startMonth={NOVEMBER} endMonth={DECEMBER} /></div>
      <p className={SAID} role="status">{day === undefined ? 'Nothing picked' : <>Picked <span dir="ltr">{pickerDay(day)}</span></>}</p>
    </div>
  )
}
/** A range is picked by its two ends. */
function Range() {
  const [range, setRange] = useState<CalendarRange | undefined>({ from: DECEMBER, to: at('2026-12-09') })
  return (
    <div className="flex flex-col gap-s3">
      <div className={BOX}><Calendar mode="range" selected={range} onSelect={setRange} today={NOW} defaultMonth={DECEMBER} startMonth={NOVEMBER} endMonth={DECEMBER} /></div>
      <p className={SAID} role="status">{range?.from ? <span dir="ltr">{`${pickerDay(range.from)} to ${pickerDay(range.to) ?? ''}`}</span> : 'Nothing picked'}</p>
    </div>
  )
}
/** Days that already hold a booking carry a dot. */
function Busy() {
  const [day, setDay] = useState<Date | undefined>(undefined)
  return <div className={BOX}><Calendar mode="single" selected={day} onSelect={setDay} today={NOW} defaultMonth={DECEMBER} startMonth={DECEMBER} endMonth={DECEMBER} modifiers={{ busy: [at('2026-12-03'), at('2026-12-10'), at('2026-12-11'), at('2026-12-19')] }} /></div>
}
/** Nothing before today can be picked, and nothing after this month. */
function NoPast() {
  const [day, setDay] = useState<Date | undefined>(undefined)
  return <div className={BOX}><Calendar mode="single" selected={day} onSelect={setDay} today={NOW} defaultMonth={NOVEMBER} startMonth={NOVEMBER} endMonth={NOVEMBER} disabled={{ before: NOW }} /></div>
}

export default defineStories({
  id: 'primitives/calendar', layer: 'primitives', covers: [],
  do: ['Give it today from the UAE clock, and every date through pickerDate.', 'Read what was picked with pickerDay: a calendar day, never an instant.', 'Call warmCalendar when the pointer or the focus reaches what opens it.', 'Say why a day cannot be picked, in a tooltip of the part that draws it.', 'Stands in for components/ui/calendar.tsx, components/ui/calendar-04.tsx and components/calendar-05.tsx in the console.'],
  dont: ['Never give it a date made from an instant: the device\'s zone would decide the day.', 'Never start the week on another day than Monday.', 'Never import the day picker anywhere else.'],
  stories: {
    default: {
      play: [{ press: 'Tab', expect: 'focus=December 1st' }, { press: 'ArrowRight', expect: 'focus=December 2nd' }, { press: 'Enter', expect: 'text=2026-12-02' }, { press: 'ArrowDown', expect: 'focus=December 9th' }, { press: 'PageUp', expect: 'text=November 2026' }],
      render: () => <OneDay />,
    },
    disabled: { render: () => <NoPast /> },
    range: { render: () => <Range /> },
    busy: { render: () => <Busy /> },
  },
})

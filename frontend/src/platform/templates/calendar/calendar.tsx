'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { CalendarProps } from './calendar.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Calendar(_props: CalendarProps) {
  return <Stub name="Calendar" size="page" parts={['head', 'filters', 'all-day band', 'grid or agenda', 'now line']} />
}

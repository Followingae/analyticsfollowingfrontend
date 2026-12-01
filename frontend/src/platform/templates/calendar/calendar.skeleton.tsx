'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { CalendarSkeletonProps } from './calendar.types'

/* Not built yet. The page's loading file draws this, so a click answers at once. */
export function CalendarSkeleton(_props: CalendarSkeletonProps) {
  return <Stub name="CalendarSkeleton" size="page" parts={['grid']} />
}

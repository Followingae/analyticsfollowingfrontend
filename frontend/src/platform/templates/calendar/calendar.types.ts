export type { CalendarEvent, CalendarProps, PageAction } from '@/platform/templates/types'

/** The page while its events have not answered: the grid at once, the blocks fade in. */
export interface CalendarSkeletonProps { view?: 'day' | 'week' | 'month' | 'agenda' }

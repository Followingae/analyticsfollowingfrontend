import { defineStories } from '@/platform/kit/define'
import { dayOf } from '@/platform/kit/fixtures/clock'
import { DayDivider } from './day-divider'

export default defineStories({
  id: 'messaging/threads/day-divider', layer: 'messaging', covers: ['04:day-divider'],
  waived: {
    loading: 'A day is known before anything is drawn.',
    'long-name': 'Its words are the day\'s.',
    arabic: 'Its words are the day\'s.',
    'no-data': 'A day is required.',
  },
  stories: {
    default: { width: 'panel', render: () => <DayDivider day={dayOf(0)} /> },
    yesterday: { width: 'panel', render: () => <DayDivider day={dayOf(-1)} /> },
    'this-week': { width: 'panel', render: () => <DayDivider day={dayOf(-3)} /> },
    'another-year': { width: 'panel', render: () => <DayDivider day={dayOf(-340)} /> },
    sticky: { width: 'panel', render: () => <DayDivider day={dayOf(-7)} form="sticky" onDay={() => undefined} /> },
  },
})

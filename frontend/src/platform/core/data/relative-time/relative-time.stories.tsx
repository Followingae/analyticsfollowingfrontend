import { defineStories } from '@/platform/kit/define'
import { at, dayOf, fromNow } from '@/platform/kit/fixtures/clock'
import { RelativeTime } from './relative-time'

export default defineStories({
  id: 'core/data/relative-time', layer: 'core', covers: ['02:relative-time'],
  waived: {
    loading: 'It draws a time that was read. While it is read the row draws its skeleton.',
    arabic: 'Times are Western digits and our own words for days and months.',
  },
  stories: {
    default: { render: () => <RelativeTime at={fromNow(-4)} /> },
    due: { render: () => <RelativeTime at={fromNow(180)} mode="due" /> },
    day: { render: () => <RelativeTime at={dayOf(3)} mode="day" /> },
    'long-name': { render: () => <RelativeTime at={at(-370, '16:10')} /> },
    'no-data': { render: () => <RelativeTime at={null} what="No date yet" /> },
  },
})

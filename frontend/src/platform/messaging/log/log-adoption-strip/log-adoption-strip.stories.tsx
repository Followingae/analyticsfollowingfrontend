import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, failed, LONG_NAME, many, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { clientWeeks } from '@/platform/kit/fixtures/messaging'
import type { ClientWeeks } from './log-adoption-strip.types'
import { LogAdoptionStrip, LogAdoptionStripSkeleton } from './log-adoption-strip'

const strip = (read: Read<readonly ClientWeeks[]>) => <LogAdoptionStrip read={read} href={(client, monday) => `/work/log?client=${client.id}&logged=${monday}`} />

export default defineStories({
  id: 'messaging/log/log-adoption-strip', layer: 'messaging', covers: ['04:log-adoption-strip'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'account'], render: () => strip(ready(many(4, (i) => clientWeeks(i)))) },
    'quiet-week': { width: 'fill', roles: ['founder'], render: () => strip(ready([clientWeeks(0, { live: true, this_week: 0 })])) },
    loading: { width: 'fill', render: () => <LogAdoptionStripSkeleton /> },
    failed: { width: 'fill', roles: ['founder'], render: () => strip(failed<readonly ClientWeeks[]>()) },
    'long-name': { width: 'fill', roles: ['founder'], render: () => strip(ready([clientWeeks(0, { client: { ...BRAND_CO, name: LONG_NAME }, this_week: NINE_DIGITS, last_week: NINE_DIGITS })])) },
    arabic: { width: 'fill', roles: ['founder'], render: () => strip(ready([clientWeeks(0, { client: { ...BRAND_CO, name: ARABIC_NAME } })])) },
    'no-data': { width: 'fill', roles: ['founder'], render: () => strip(ready<readonly ClientWeeks[]>([])) },
  },
})

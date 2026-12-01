import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { CHASE } from '@/platform/kit/fixtures/domain'
import type { ChaseClient } from './review-chase-list.types'
import { ChaseGroupHead, ReviewChaseList, ReviewChaseListSkeleton } from './review-chase-list'

export default defineStories({
  id: 'domain/review/review-chase-list', layer: 'domain', covers: ['07:review-chase-list'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => <ReviewChaseList read={ready(CHASE)} href={(item) => `/work/content/chase?id=${item.id}`} onVerb={() => undefined} /> },
    today: { width: 'panel', render: () => <ReviewChaseList read={ready(CHASE)} form="today" href={(item) => `/work/content/chase?id=${item.id}`} allHref="/work/content/chase" onVerb={() => undefined} /> },
    head: { width: 'fill', render: () => <ChaseGroupHead group={CHASE[0]} action={<span>Remind client</span>} /> },
    loading: { width: 'fill', render: () => <ReviewChaseListSkeleton groups={2} /> },
    failed: { width: 'fill', render: () => <ReviewChaseList read={failed<readonly ChaseClient[]>()} href={() => '/work/content/chase'} onVerb={() => undefined} /> },
    'long-name': { width: 'fill', render: () => <ReviewChaseList read={ready(CHASE.map((g) => ({ ...g, client: { ...g.client, name: LONG_NAME }, waiting: NINE_DIGITS, oldestDays: NINE_DIGITS, late: NINE_DIGITS })))} href={() => '/work/content/chase'} onVerb={() => undefined} /> },
    arabic: { width: 'fill', render: () => <ReviewChaseList read={ready(CHASE.map((g) => ({ ...g, client: { ...g.client, name: ARABIC_NAME } })))} form="manager" href={() => '/work/content/chase'} onVerb={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <ReviewChaseList read={ready<readonly ChaseClient[]>([])} href={() => '/work/content/chase'} onVerb={() => undefined} /> },
    'by-role': { width: 'fill', roles: ['founder', 'account', 'talent'], render: () => <ReviewChaseList read={ready(CHASE)} href={(item) => `/work/content/chase?id=${item.id}`} onVerb={() => undefined} /> },
  },
})

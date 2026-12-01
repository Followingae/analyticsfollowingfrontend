import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { AUDIENCE } from '@/platform/kit/fixtures/domain'
import { AudienceSummary, AudienceSummarySkeleton } from './audience-summary'

export default defineStories({
  id: 'shared/creators/audience-summary', layer: 'shared', covers: ['03:audience-summary'],
  stories: {
    default: { width: 'fill', render: () => <AudienceSummary blocks={AUDIENCE} /> },
    inline: { width: 'panel', render: () => <AudienceSummary blocks={AUDIENCE} form="inline" /> },
    loading: { width: 'fill', render: () => <AudienceSummarySkeleton blocks={3} /> },
    'long-name': { width: 'fill', render: () => <AudienceSummary blocks={[{ kind: 'languages', source: 'captions', measuredAt: at(-120, '09:00'), stale: true, shares: [{ key: 'a', label: LONG_NAME, share: 100 }] }]} /> },
    arabic: { width: 'fill', render: () => <AudienceSummary blocks={[{ kind: 'languages', source: 'captions', measuredAt: at(-2, '09:00'), shares: [{ key: 'ar', label: ARABIC_NAME, share: 64 }, { key: 'en', label: 'English', share: 36 }] }]} /> },
    'no-data': { width: 'fill', render: () => <AudienceSummary blocks={[]} /> },
    phone: { width: 'panel', render: () => <AudienceSummary blocks={AUDIENCE.slice(0, 1)} /> },
  },
})

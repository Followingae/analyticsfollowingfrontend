import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { INBOX_FILTERS, INBOX_VIEWS, listState, SEGMENTS } from '@/platform/kit/fixtures/messaging'
import type { InboxSegment } from './inbox-filters.types'
import { InboxFilters, InboxFiltersSkeleton } from './inbox-filters'

const filters = (segments: readonly InboxSegment[] = SEGMENTS, o: Parameters<typeof listState>[0] = {}) => <InboxFilters state={listState({ views: INBOX_VIEWS, ...o })} segments={segments} segment="all" onSegment={() => undefined} filters={INBOX_FILTERS} search={{ label: 'Search the inbox' }} />

export default defineStories({
  id: 'messaging/triage/inbox-filters', layer: 'messaging', covers: ['04:inbox-filters'],
  do: ['Replaces the filters of the desk.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent'], render: () => filters() },
    'live-work': { width: 'fill', roles: ['talent'], render: () => filters(SEGMENTS.map((s) => ({ ...s, late: s.id === 'creators' }))) },
    filtered: { width: 'fill', roles: ['talent'], render: () => filters(SEGMENTS, { filtered: true }) },
    'no-creators': { width: 'fill', roles: ['sales'], render: () => filters(SEGMENTS.filter((s) => s.id !== 'creators' && s.id !== 'drafts')) },
    loading: { width: 'fill', render: () => <InboxFiltersSkeleton segments={4} /> },
    'long-name': { width: 'fill', render: () => filters([{ id: 'all', label: LONG_NAME, count: NINE_DIGITS, late: false }]) },
    arabic: { width: 'fill', render: () => filters([{ id: 'all', label: ARABIC_NAME, count: 2, late: false }]) },
    'no-data': { width: 'fill', render: () => filters(SEGMENTS.map((s) => ({ ...s, count: null })), { views: [] }) },
  },
})

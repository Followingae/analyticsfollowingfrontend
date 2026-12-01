import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { contentItem, teamBrief } from '@/platform/kit/fixtures/domain'
import { ContentItemCard, ContentItemCardSkeleton } from './content-item-card'

export default defineStories({
  id: 'domain/deliver/content-item-card', layer: 'domain', covers: ['03:content-item-card'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => <ContentItemCard row={contentItem(0)} href="/work/content?id=item_0" onVerb={() => undefined} /> },
    row: { width: 'fill', roles: ['account'], render: () => <ContentItemCard row={contentItem(1, { state: 'changes_requested', note: 'Start with the product, then the view.' })} form="row" href="/work/content?id=item_1" onVerb={() => undefined} /> },
    approved: { roles: ['account'], render: () => <ContentItemCard row={contentItem(2, { state: 'approved', decided: { by: 'client', at: at(-1, '14:05') } })} href="/work/content?id=item_2" onVerb={() => undefined} /> },
    loading: { render: () => <ContentItemCardSkeleton count={1} /> },
    uploading: { roles: ['talent'], render: () => <ContentItemCard row={contentItem(3, { poster: null, upload: 0.4, state: 'in_production' })} href="/work/content?id=item_3" onVerb={() => undefined} /> },
    'long-name': { roles: ['founder'], render: () => <ContentItemCard row={contentItem(0, { creator: teamBrief(0, { name: LONG_NAME }), deliverable: LONG_NAME, note: `${LONG_NAME} ${LONG_NAME}`, outside: { href: 'https://example.com/review/1', comments: NINE_DIGITS }, version: 12 })} href="/work/content?id=item_0" onVerb={() => undefined} /> },
    arabic: { roles: ['account'], render: () => <ContentItemCard row={contentItem(0, { creator: teamBrief(0, { name: ARABIC_NAME }), note: ARABIC_LINE, state: 'changes_requested' })} href="/work/content?id=item_0" onVerb={() => undefined} /> },
    'no-data': { roles: ['founder'], render: () => <ContentItemCard row={contentItem(0, { poster: null, state: null, since: null, note: null, outside: null, checkedBy: null, decided: null, window: null, rounds: null })} href="/work/content?id=item_0" onVerb={() => undefined} /> },
    'by-role': { roles: ['founder', 'talent', 'account'], render: () => <ContentItemCard row={contentItem(0, { state: 'checked', checkedBy: 'account' })} href="/work/content?id=item_0" onVerb={() => undefined} /> },
  },
})

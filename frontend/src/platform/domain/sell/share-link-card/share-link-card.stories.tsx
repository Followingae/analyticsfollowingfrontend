import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { shareLinkOf } from '@/platform/kit/fixtures/domain'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { ShareLinkCard, ShareLinkCardSkeleton } from './share-link-card'

export default defineStories({
  id: 'domain/sell/share-link-card', layer: 'domain', covers: ['03:share-link-card'],
  surfaces: ['review'],
  waived: {
    'by-role': 'Every role that may see the link reads the same card. What may be done with it is in its grants, not in the role.',
  },
  stories: {
    default: { width: 'fill', render: () => <ShareLinkCard link={shareLinkOf(0)} onVerb={() => undefined} onGate={() => undefined} /> },
    card: { width: 'panel', render: () => <ShareLinkCard link={shareLinkOf(1, { preview: PLATES[4] })} form="card" onVerb={() => undefined} /> },
    expired: { width: 'fill', render: () => <ShareLinkCard link={shareLinkOf(2, { state: 'expired', expiresAt: at(-2, '00:00') })} onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <ShareLinkCardSkeleton /> },
    'long-name': { width: 'fill', render: () => <ShareLinkCard link={shareLinkOf(0, { purpose: LONG_NAME, address: `https://example.com/${LONG_NAME.replace(/ /g, '-')}/${NINE_DIGITS}`, audience: LONG_NAME, opens: NINE_DIGITS })} /> },
    arabic: { width: 'fill', render: () => <ShareLinkCard link={shareLinkOf(0, { purpose: ARABIC_NAME })} /> },
    'no-data': { width: 'fill', render: () => <ShareLinkCard link={shareLinkOf(0, { target: null, audience: null, state: null, expiresAt: null, opens: null, lastOpenedAt: null, createdBy: null })} form="inline" /> },
  },
})

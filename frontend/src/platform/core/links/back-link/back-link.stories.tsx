import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { BackLink } from './back-link'

export default defineStories({
  id: 'core/links/back-link', layer: 'core', covers: ['02:back-link'],
  waived: {
    loading: 'A link is drawn at once.',
    'no-data': 'It always has a name and an address. A page with nowhere to go back to draws none.',
  },
  stories: {
    default: { render: () => <BackLink label="Proposals" href="/work/proposals" /> },
    icon: { render: () => <BackLink label="Proposals" href="/work/proposals" form="icon" /> },
    'long-name': { width: 'panel', render: () => <BackLink label={LONG_NAME} href="/work/proposals" /> },
    arabic: { render: () => <BackLink label={ARABIC_NAME} href="/work/lists/l1" /> },
  },
})

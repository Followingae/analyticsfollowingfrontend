import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { AppLink } from './app-link'

export default defineStories({
  id: 'core/links/app-link', layer: 'core', covers: [],
  waived: {
    loading: 'A link is drawn at once. What it leads to loads behind it.',
    'no-data': 'A link always has an address and a name. Where a person may not open a record its name is plain text and no link.',
  },
  stories: {
    default: { render: () => <AppLink href="/work/creators">All creators</AppLink> },
    current: { render: () => <AppLink href="/work/creators" current>All creators</AppLink> },
    'long-name': { width: 'panel', render: () => <AppLink href="/work/creators">{LONG_NAME}</AppLink> },
    arabic: { render: () => <AppLink href="/work/creators/c1"><span dir="auto">{ARABIC_NAME}</span></AppLink> },
  },
})

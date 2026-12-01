import { defineStories } from '@/platform/kit/define'
import { briefRow, briefSummary, none, TOO_MANY } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, failed, LONG_NAME, ready } from '@/platform/kit/fixtures/core'
import type { BriefSummary } from './new-brief-entry.types'
import { NewBriefEntry, NewBriefEntrySkeleton } from './new-brief-entry'

const P = { onNew: none, briefHref: (id: string) => `/briefs/${id}`, proposalHref: (id: string) => `/proposals/${id}`, allHref: '/briefs', quotesHref: '/inflink/new' }

export default defineStories({
  id: 'brand/briefs/new-brief-entry', layer: 'brand', covers: ['07:new-brief-entry'],
  surfaces: ['review'],
  do: ['Replaces Post a brief of components/brand/BrandHome.tsx, which is called Get creator quotes from then on.'],
  stories: {
    default: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary())} /> },
    'header-with-quotes': { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ quotes: true }))} form="header" /> },
    refused: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary())} press={TOO_MANY} /> },
    home: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ draft: null, drafts: 0 }))} form="home" /> },
    'home-draft': { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary())} form="home" /> },
    'home-several-drafts': { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ drafts: 3 }))} form="home" /> },
    invite: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ draft: null, drafts: 0, latest: [] }))} form="invite" /> },
    'may-not-write': { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ mayWrite: false }))} /> },
    loading: { width: 'panel', render: () => <NewBriefEntrySkeleton form="home" /> },
    error: { width: 'panel', render: () => <NewBriefEntry {...P} read={failed<BriefSummary>()} form="home" /> },
    'long-name': { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ draft: briefRow(0, { name: LONG_NAME }) }))} form="home" /> },
    arabic: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary({ draft: briefRow(0, { name: ARABIC_LINE }) }))} form="home" /> },
    phone: { width: 'panel', render: () => <NewBriefEntry {...P} read={ready(briefSummary())} form="home" /> },
  },
})

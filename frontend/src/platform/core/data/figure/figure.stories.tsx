import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Figure, FigureSkeleton } from './figure'

export default defineStories({
  id: 'core/data/figure', layer: 'core', covers: ['01:figure', '02:figure'],
  waived: {
    arabic: 'A figure is digits, which stay Western, and a unit of ours.',
  },
  stories: {
    default: { render: () => <Figure value={12480} unknown="Followers not measured" size="l" change={{ by: 12, since: 'since October', goodWhen: 'up' }} /> },
    loading: { render: () => <FigureSkeleton size="l" /> },
    'long-name': { render: () => <Figure value={NINE_DIGITS} unknown="Followers not measured" format="exact" size="xl" unit="followers across every platform we measure" /> },
    'no-data': { render: () => <Figure value={null} unknown="Followers not measured" where="cell" /> },
    percent: { render: () => <Figure value={4.2} unknown="Engagement not measured" format="engagement" size="m" /> },
  },
})

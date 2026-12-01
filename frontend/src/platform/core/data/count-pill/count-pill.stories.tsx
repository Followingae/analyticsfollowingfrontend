import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { CountPill } from './count-pill'

export default defineStories({
  id: 'core/data/count-pill', layer: 'core', covers: ['02:count-pill'],
  waived: {
    loading: 'While a count is not known nothing is drawn. It pops in once it is.',
    arabic: 'It is digits only. Its noun is ours and is only read out.',
  },
  stories: {
    default: { render: () => <CountPill count={12} noun="waiting" /> },
    fact: { render: () => <CountPill count={0} kind="fact" noun="creators" /> },
    dot: { render: () => <CountPill count={3} kind="dot" noun="unread" /> },
    'long-name': { render: () => <CountPill count={NINE_DIGITS} noun="waiting" /> },
    'no-data': { render: () => <CountPill count={null} noun="waiting" /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { failed, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { LoadMore } from './load-more'

const READ = failed<null>()
const ERROR = READ.status === 'failed' ? READ.error : null

export default defineStories({
  id: 'core/lists/load-more', layer: 'core', covers: ['02:load-more'],
  waived: {
    arabic: 'It says counts and a noun of ours.',
  },
  stories: {
    default: { width: 'panel', render: () => <LoadMore shown={300} total={2431} noun={{ one: 'creator', many: 'creators' }} state="more" onMore={() => undefined} step={100} /> },
    loading: { width: 'panel', render: () => <LoadMore shown={300} total={2431} noun={{ one: 'creator', many: 'creators' }} state="loading" onMore={() => undefined} /> },
    all: { width: 'panel', render: () => <LoadMore shown={2431} total={2431} noun={{ one: 'creator', many: 'creators' }} state="all" onMore={() => undefined} /> },
    failed: { width: 'panel', render: () => <LoadMore shown={300} total={2431} noun={{ one: 'creator', many: 'creators' }} state="failed" error={ERROR} onMore={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <LoadMore shown={NINE_DIGITS - 1} total={NINE_DIGITS} noun={{ one: 'creator', many: 'creators' }} state="more" onMore={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <LoadMore shown={12} total={null} noun={{ one: 'creator', many: 'creators' }} state="more" onMore={() => undefined} /> },
  },
})

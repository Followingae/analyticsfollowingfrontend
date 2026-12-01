import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { JumpToLatest } from './jump-to-latest'

export default defineStories({
  id: 'messaging/threads/jump-to-latest', layer: 'messaging', covers: ['04:jump-to-latest'],
  waived: {
    loading: 'It stands over a stream that is already there.',
    arabic: 'Its words are ours and its digits run left to right.',
  },
  stories: {
    default: { render: () => <JumpToLatest count={3} onJump={() => undefined} /> },
    'nothing-new': { render: () => <JumpToLatest count={0} onJump={() => undefined} /> },
    'long-name': { render: () => <JumpToLatest count={NINE_DIGITS} onJump={() => undefined} /> },
    'no-data': { render: () => <JumpToLatest count={null} onJump={() => undefined} /> },
  },
})

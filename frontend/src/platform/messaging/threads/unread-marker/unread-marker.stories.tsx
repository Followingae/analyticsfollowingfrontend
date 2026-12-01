import { defineStories } from '@/platform/kit/define'
import { UnreadMarker } from './unread-marker'

export default defineStories({
  id: 'messaging/threads/unread-marker', layer: 'messaging', covers: ['04:unread-marker'],
  waived: {
    loading: 'It stands in a stream that is already there.',
    'long-name': 'Its one word is ours.',
    arabic: 'Its one word is ours.',
    'no-data': 'It holds nothing.',
  },
  stories: {
    default: { width: 'panel', render: () => <UnreadMarker /> },
    leaving: { width: 'panel', render: () => <UnreadMarker state="leaving" /> },
  },
})

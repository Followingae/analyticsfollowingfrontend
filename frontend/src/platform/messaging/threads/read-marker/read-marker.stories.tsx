import { defineStories } from '@/platform/kit/define'

export default defineStories({
  id: 'messaging/threads/read-marker', layer: 'messaging', covers: ['04:read-marker'],
  do: ['Replaces how the old bell marked things read.', 'Use it wherever a stream or an entry is read: a list of messages through its onSeen, an entry with whole.'],
  waived: {
    loading: 'It is a rule and draws nothing.',
    'long-name': 'It is a rule and draws nothing.',
    arabic: 'It is a rule and draws nothing.',
    'no-data': 'It is a rule and draws nothing.',
  },
  stories: {
    default: { width: 'panel', render: () => <p className="text-body text-ink">A line is read after one second, half visible, in a window that has the focus.</p> },
  },
})

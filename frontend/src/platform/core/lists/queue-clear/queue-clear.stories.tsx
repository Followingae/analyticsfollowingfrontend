import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { QueueClear } from './queue-clear'

export default defineStories({
  id: 'core/lists/queue-clear', layer: 'core', covers: ['01:clear-line', '02:queue-clear'],
  waived: {
    loading: 'It is drawn only after a read that succeeded. While the queue is read its skeleton stands there.',
    arabic: 'Its sentence is written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <QueueClear line="Nothing waiting on you." next="Next: an ask due Thu 09:00" checkedAt={fromNow(-2)} /> },
    page: { width: 'fill', render: () => <QueueClear line="No decisions waiting." checkedAt={fromNow(-2)} form="page" /> },
    'long-name': { width: 'panel', render: () => <QueueClear line={LONG_NAME} next={LONG_NAME} checkedAt={fromNow(-2)} /> },
    'no-data': { width: 'panel', render: () => <QueueClear line="Nothing waiting on you." checkedAt={null} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { Spinner } from './spinner'

export default defineStories({
  id: 'core/feedback/spinner', layer: 'core', covers: ['02:spinner'],
  waived: {
    loading: 'It is the loading mark itself.',
    arabic: 'It holds no text of a person.',
    'no-data': 'It holds no data.',
  },
  stories: {
    default: { render: () => <Spinner label="Sending" /> },
    'long-name': { render: () => <Spinner size={16} label={LONG_NAME} /> },
  },
})

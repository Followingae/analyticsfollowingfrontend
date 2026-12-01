import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Progress } from './progress'

export default defineStories({
  id: 'core/feedback/progress', layer: 'core', covers: ['02:progress'],
  waived: {
    arabic: 'Its label names an action of ours.',
    'no-data': 'A progress without a count is the story "loading". Nothing to report: not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <Progress label="Exporting creators" value={120} max={400} /> },
    loading: { width: 'panel', render: () => <Progress form="indeterminate" label="Reading the file" /> },
    failed: { width: 'panel', render: () => <Progress label="Importing creators" value={212} max={400} state="failed" /> },
    steps: { width: 'panel', render: () => <Progress form="steps" label="Setting up the campaign" value={2} max={4} /> },
    'long-name': { width: 'panel', render: () => <Progress label={LONG_NAME} value={NINE_DIGITS - 1} max={NINE_DIGITS} /> },
  },
})

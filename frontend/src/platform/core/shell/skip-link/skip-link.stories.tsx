import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { SkipLink } from './skip-link'

export default defineStories({
  id: 'core/shell/skip-link', layer: 'core', covers: [],
  waived: {
    loading: 'A link is drawn at once.',
    arabic: 'Its label is written by us.',
    'no-data': 'It always has its label.',
  },
  stories: {
    default: { render: () => <SkipLink /> },
    'long-name': { width: 'panel', render: () => <SkipLink label={LONG_NAME} /> },
  },
})

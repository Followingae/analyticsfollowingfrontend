import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Divider } from './divider'

export default defineStories({
  id: 'core/page/divider', layer: 'core', covers: ['02:divider'],
  waived: {
    loading: 'A rule has no state.',
    'no-data': 'A rule holds no data. Its label is optional and the story "default" is the rule without one.',
  },
  stories: {
    default: { width: 'panel', render: () => <Divider /> },
    labelled: { width: 'panel', render: () => <Divider label="Earlier" /> },
    'long-name': { width: 'panel', render: () => <Divider label={LONG_NAME} /> },
    arabic: { width: 'panel', render: () => <Divider label={ARABIC_NAME} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { InfoDot } from './info-dot'

export default defineStories({
  id: 'core/overlays/info-dot', layer: 'core', covers: ['02:info-dot'],
  waived: {
    loading: 'Its text comes with the page and is not read from the server.',
  },
  stories: {
    default: { render: () => <InfoDot why="kit.sample" of="Margin" /> },
    'long-name': { render: () => <InfoDot why="kit.sample" of={LONG_NAME} /> },
    arabic: { render: () => <InfoDot why="kit.sample" of={ARABIC_NAME} /> },
    'no-data': { render: () => <InfoDot why="kit.nobody-wrote-this" of="Margin" /> },
  },
})

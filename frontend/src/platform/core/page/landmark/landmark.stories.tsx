import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Landmark } from './landmark'

export default defineStories({
  id: 'core/page/landmark', layer: 'core', covers: [],
  waived: {
    loading: 'The region stands at once. What loads is inside it.',
    'no-data': 'The region has no data of its own.',
  },
  stories: {
    default: { width: 'fill', render: () => <Landmark as="region" label="Creators"><p>The page</p></Landmark> },
    'long-name': { width: 'fill', render: () => <Landmark as="region" label={LONG_NAME}><p>{LONG_NAME}</p></Landmark> },
    arabic: { width: 'fill', render: () => <Landmark as="region" label={ARABIC_NAME}><p dir="auto">{ARABIC_LINE}</p></Landmark> },
  },
})

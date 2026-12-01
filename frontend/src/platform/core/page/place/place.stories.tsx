import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Place } from './place'

export default defineStories({
  id: 'core/page/place', layer: 'core', covers: [],
  waived: {
    loading: 'It places a child and has no state of its own.',
    'no-data': 'A place without a child is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <div className="relative aspect-video w-full"><Place x={0.25} y={0.5} anchor="centre"><span>Pin</span></Place></div> },
    'long-name': { width: 'panel', render: () => <div className="relative aspect-video w-full"><Place x={0} y={0.1} w={1} h={0.3}><span>{LONG_NAME}</span></Place></div> },
    arabic: { width: 'panel', render: () => <div className="relative aspect-video w-full"><Place x={0.5} y={0.5} w={0.5} h={0.25}><span dir="auto">{ARABIC_NAME}</span></Place></div> },
  },
})

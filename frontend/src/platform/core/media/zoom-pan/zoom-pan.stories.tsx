import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { ZoomPan } from './zoom-pan'

export default defineStories({
  id: 'core/media/zoom-pan', layer: 'core', covers: [],
  waived: {
    loading: 'It holds a child and has no state of its own. The picture inside it loads by itself.',
    arabic: 'It holds no text.',
    'no-data': 'Without a child it is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <ZoomPan label="Screenshot 2 of 4"><p>Picture</p></ZoomPan> },
    'long-name': { width: 'panel', render: () => <ZoomPan label={LONG_NAME} max={8}><p>{LONG_NAME}</p></ZoomPan> },
  },
})

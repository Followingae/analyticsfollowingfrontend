import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATE_NAMES, PLATES } from '@/platform/kit/fixtures/plates'
import { Picture } from './picture'

export default defineStories({
  id: 'core/media/picture', layer: 'core', covers: [],
  waived: {
    loading: 'The box stands at its final size on fill and the picture fades in. It has no skeleton of its own.',
    arabic: 'It holds no text. Its alt is ours or the name beside it.',
  },
  stories: {
    default: { width: 'panel', render: () => <Picture src={PLATES[0]} alt={PLATE_NAMES[0]} aspect="4/5" /> },
    square: { width: 'panel', render: () => <Picture src={PLATES[2]} alt={PLATE_NAMES[2]} aspect="square" fit="contain" onOpen={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <Picture src={PLATES[4]} alt={LONG_NAME} aspect="video" /> },
    'no-data': { width: 'panel', render: () => <Picture src={null} alt="" aspect="3/4" /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATE_NAMES, PLATES } from '@/platform/kit/fixtures/plates'
import type { LightboxItem } from './lightbox.types'
import { Lightbox } from './lightbox'

const ITEMS: readonly LightboxItem[] = [{ id: 'a', kind: 'picture', src: PLATES[2], alt: PLATE_NAMES[2] }, { id: 'b', kind: 'picture', src: PLATES[0], alt: PLATE_NAMES[0] }]

export default defineStories({
  id: 'core/overlays/lightbox', layer: 'core', covers: [],
  waived: {
    loading: 'It opens on something that is already on the page. The large file fades in over the small one.',
    'no-data': 'Without an item it is not opened.',
  },
  stories: {
    default: { width: 'panel', render: () => <Lightbox label="Screenshots of the insights" items={ITEMS} at="a" onAt={() => undefined} onClose={() => undefined} foot={(item) => <p>{item.alt}</p>} /> },
    'long-name': { width: 'panel', render: () => <Lightbox label={LONG_NAME} items={[{ id: 'a', kind: 'picture', src: PLATES[4], alt: LONG_NAME }]} at="a" onAt={() => undefined} onClose={() => undefined} /> },
    arabic: { width: 'panel', render: () => <Lightbox label="Files" items={[{ id: 'a', kind: 'document', src: '', alt: ARABIC_NAME }]} at="a" onAt={() => undefined} onClose={() => undefined} /> },
  },
})

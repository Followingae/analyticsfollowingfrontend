import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { IconDisc } from './icon-disc'

export default defineStories({
  id: 'core/data/icon-disc', layer: 'core', covers: ['01:icon-disc', '02:icon-disc'],
  waived: {
    loading: 'A disc is static.',
    arabic: 'It holds a glyph and no text.',
    'no-data': 'A disc always has its glyph.',
  },
  stories: {
    default: { render: () => <IconDisc icon="megaphone" /> },
    tone: { render: () => <IconDisc icon="check" tone="good" size={32} alone="Clear" /> },
    large: { render: () => <IconDisc icon="fileText" size={56} /> },
    'long-name': { render: () => <IconDisc icon="megaphone" alone={LONG_NAME} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { EntityTile } from './entity-tile'

export default defineStories({
  id: 'core/data/entity-tile', layer: 'core', covers: ['01:logo-tile', '02:entity-tile'],
  waived: {
    loading: 'While its logo loads the letter stands behind it. The logo fades in over it.',
  },
  stories: {
    default: { render: () => <EntityTile name="Brand Co" /> },
    kind: { render: () => <EntityTile name="Summer Launch" kind="proposal" size={56} /> },
    logo: { render: () => <EntityTile name="Brand Co" size={96} image={PLATES[3]} child={{ name: 'Brand Co Cafe' }} /> },
    'long-name': { render: () => <EntityTile name={LONG_NAME} size={40} /> },
    arabic: { render: () => <EntityTile name={ARABIC_NAME} size={40} /> },
    'no-data': { render: () => <EntityTile name="" size={40} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, SARA, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { EntityLink } from './entity-link'

export default defineStories({
  id: 'core/links/entity-link', layer: 'core', covers: ['03:entity-link'],
  waived: {
    loading: 'A name is drawn as soon as its row is. Its peek draws its own skeleton.',
    'no-data': 'A reference always has a name. A record that is gone is the story "gone".',
  },
  stories: {
    default: { render: () => <EntityLink of={BRAND_CO} /> },
    mark: { render: () => <EntityLink of={SARA} form="mark" /> },
    chip: { render: () => <EntityLink of={SUMMER_LAUNCH} form="chip" /> },
    gone: { render: () => <EntityLink of={SUMMER_LAUNCH} gone /> },
    'long-name': { width: 'panel', render: () => <EntityLink of={{ ...BRAND_CO, name: LONG_NAME }} form="mark" /> },
    arabic: { render: () => <EntityLink of={{ ...SARA, name: ARABIC_NAME }} form="mark" /> },
  },
})

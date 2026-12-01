import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Tag, TagList } from './tag'

export default defineStories({
  id: 'core/data/tag', layer: 'core', covers: ['02:tag'],
  waived: {
    loading: 'A tag is drawn from a value that was read. While it is read the row draws its skeleton.',
  },
  stories: {
    default: { render: () => <Tag label="Food" /> },
    removable: { render: () => <Tag form="removable" label="Country: UAE" onRemove={() => undefined} /> },
    toggle: { render: () => <Tag form="toggle" label="Late" count={3} on onToggle={() => undefined} /> },
    list: { render: () => <TagList label="Categories" tags={['Food', 'Travel', 'Beauty', 'Fitness', 'Family']} show={2} /> },
    'long-name': { width: 'panel', render: () => <Tag label={LONG_NAME} count={NINE_DIGITS} /> },
    arabic: { render: () => <Tag label={ARABIC_NAME} /> },
    'no-data': { render: () => <TagList label="Categories" tags={[]} /> },
  },
})

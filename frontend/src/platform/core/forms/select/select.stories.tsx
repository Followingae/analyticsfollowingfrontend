import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Select } from './select'

const OPTIONS = [{ value: 'reel', label: 'Reel', icon: 'film' }, { value: 'story', label: 'Story', icon: 'image', caption: 'Up for a day' }, { value: 'carousel', label: 'Carousel', blocked: 'Not offered on this platform' }] as const

export default defineStories({
  id: 'core/forms/select', layer: 'core', covers: ['02:select'],
  waived: {
    loading: 'Its choices are fixed and come with the page. A list from the server is a Combobox.',
  },
  stories: {
    default: { width: 'panel', render: () => <Select label="Deliverable" options={OPTIONS} value="reel" onChange={() => undefined} placeholder="Choose a deliverable" /> },
    inline: { render: () => <Select label="Deliverable" options={OPTIONS} value="story" onChange={() => undefined} placeholder="Choose" form="inline" size="sm" /> },
    'long-name': { width: 'panel', render: () => <Select label={LONG_NAME} options={[{ value: 'a', label: LONG_NAME, caption: LONG_NAME }]} value="a" onChange={() => undefined} placeholder={LONG_NAME} /> },
    arabic: { width: 'panel', render: () => <Select label="List" options={[{ value: 'a', label: ARABIC_NAME }]} value="a" onChange={() => undefined} placeholder="Choose a list" /> },
    'no-data': { width: 'panel', render: () => <Select label="Deliverable" options={OPTIONS} value={null} onChange={() => undefined} placeholder="Choose a deliverable" /> },
  },
})

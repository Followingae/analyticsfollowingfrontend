import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { SearchField, SearchTrigger } from './search-field'

export default defineStories({
  id: 'core/lists/search-field', layer: 'core', covers: ['02:search-field'],
  waived: {
    'no-data': 'An empty field is the story "default". A list that found nothing draws NoMatches.',
  },
  stories: {
    default: { render: () => <SearchField value="" onChange={() => undefined} label="Search creators" page /> },
    typed: { render: () => <SearchField value="sara" onChange={() => undefined} label="Search creators" scope="in Brand Co" found={3} /> },
    loading: { render: () => <SearchField value="sara" onChange={() => undefined} label="Search creators" searching /> },
    trigger: { render: () => <SearchTrigger label="Search or jump to" keys="Ctrl+k" onOpen={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <SearchField value={LONG_NAME} onChange={() => undefined} label={LONG_NAME} width="full" /> },
    arabic: { render: () => <SearchField value={ARABIC_NAME} onChange={() => undefined} label="Search creators" size="sm" /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { entryLink, record } from '@/platform/kit/fixtures/messaging'
import { TagChips } from './tag-chips'

export default defineStories({
  id: 'messaging/logging/tag-chips', layer: 'messaging', covers: ['04:tag-chips'],
  waived: {
    loading: 'It draws what it was given. The panel that reads it draws the skeleton.',
  },
  stories: {
    default: { render: () => <TagChips records={[record('creator', 'Sara Haddad'), record('proposal', 'Summer Launch proposal')]} /> },
    removable: { render: () => <TagChips records={[record('creator', 'Sara Haddad')]} onRemove={() => undefined} onFilter={() => undefined} /> },
    'no-access': { render: () => <TagChips records={[record('booking', 'A booking', false)]} /> },
    about: { width: 'panel', render: () => <TagChips form="about" entries={[entryLink(0), entryLink(1, { late: true })]} total={14} href="/work/log?record=creator:creator_1" onOpen={() => undefined} /> },
    'long-name': { render: () => <TagChips records={[record('campaign', LONG_NAME)]} /> },
    arabic: { render: () => <TagChips records={[record('creator', ARABIC_NAME)]} /> },
    'no-data': { render: () => <TagChips records={[]} /> },
  },
})

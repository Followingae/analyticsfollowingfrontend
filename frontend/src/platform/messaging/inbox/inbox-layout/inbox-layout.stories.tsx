import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { InboxLayoutProps } from './inbox-layout.types'
import { InboxLayout, InboxLayoutSkeleton } from './inbox-layout'

const pane = (o: Partial<InboxLayoutProps> = {}) => <InboxLayout label="Conversation with Sara Haddad" header={<p>Header</p>} stream={<p>Stream</p>} field={<p>Field</p>} {...o} />

export default defineStories({
  id: 'messaging/inbox/inbox-layout', layer: 'messaging', covers: ['04:inbox-layout'],
  do: ['Replaces the sheet of the open call chats as the place where creators are answered.'],
  stories: {
    default: { width: 'fill', render: () => pane() },
    'with-a-draft': { width: 'fill', render: () => pane({ drafts: <p>A draft waits</p> }) },
    offline: { width: 'fill', render: () => pane({ banner: <p>Offline</p> }) },
    stale: { width: 'fill', render: () => pane({ stale: <p>Showing 14:05</p> }) },
    'in-a-sheet': { width: 'panel', render: () => pane({ form: 'sheet' }) },
    loading: { width: 'fill', render: () => <InboxLayoutSkeleton header={<p>Header</p>} /> },
    'long-name': { width: 'fill', render: () => pane({ label: LONG_NAME, header: <p dir="auto">{LONG_NAME}</p> }) },
    arabic: { width: 'fill', render: () => pane({ label: ARABIC_NAME, header: <p dir="auto">{ARABIC_NAME}</p> }) },
    'no-data': { width: 'fill', render: () => pane({ stream: null, field: <p>Nothing can be written here.</p> }) },
  },
})

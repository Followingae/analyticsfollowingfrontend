import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { InboxProps } from './inbox.types'
import { Inbox } from './inbox'
import { InboxSkeleton } from './inbox.skeleton'

const inbox = (pane: InboxProps['pane'], name = 'Sara Haddad', mode: InboxProps['mode'] = 'triage') => (
    <Inbox title="Inbox" mode={mode} rail={<p>Rail</p>} list={mode === 'triage' ? <p dir="auto">{name}</p> : undefined} conversation={<p dir="auto">{name}</p>} context={<p>Context</p>} pane={pane} onPane={() => undefined} clear={{ line: 'Nothing to answer.' }} />
  )

export default defineStories({
  id: 'templates/inbox', layer: 'templates', covers: ['05:inbox-template'],
  waived: {
    error: 'Each pane is drawn by the screen from a read of its own, and fails by itself in its own place. The template holds no read.',
    offline: 'Each pane says by itself that it is offline, and the shell\'s line says it for the page. The template holds no read.',
    'no-access': 'A person without the module never reaches the page: the root draws "This page is not part of your role" in the shell.',
    'ten-thousand': 'The list pane is the screen\'s, and its length is told in the story of the list that fills it.',
  },
  stories: {
    default: { width: 'fill', render: () => inbox('conversation') },
    loading: { width: 'fill', render: () => <InboxSkeleton mode="triage" /> },
    empty: { width: 'fill', render: () => <Inbox title="Inbox" mode="triage" rail={<p>Rail</p>} conversation={null} pane="list" onPane={() => undefined} clear={{ line: 'Nothing to answer.' }} /> },
    'one-item': { width: 'fill', render: () => inbox('conversation', 'Sara Haddad', 'conversation') },
    'long-name': { width: 'fill', render: () => inbox('conversation', LONG_NAME) },
    arabic: { width: 'fill', render: () => inbox('conversation', ARABIC_NAME) },
    phone: { width: 'fill', render: () => inbox('list') },
  },
})

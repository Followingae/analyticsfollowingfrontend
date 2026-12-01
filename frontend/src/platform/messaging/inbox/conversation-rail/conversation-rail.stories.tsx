import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { conversation, railProps } from '@/platform/kit/fixtures/messaging'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { ConversationRailProps } from './conversation-rail.types'
import { ConversationRail, ConversationRailSkeleton } from './conversation-rail'

const rail = (o: Partial<ConversationRailProps> = {}) => <ConversationRail {...railProps()} {...o} />

export default defineStories({
  id: 'messaging/inbox/conversation-rail', layer: 'messaging', covers: ['04:conversation-rail'],
  density: true,
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent'], render: () => rail() },
    folded: { width: 'panel', roles: ['founder'], render: () => rail({ folded: ['creators'] }) },
    'one-failed': { width: 'panel', roles: ['founder'], render: () => rail({ sections: [{ id: 'creators', label: 'Creator chats', lanes: [{ id: 'mine', label: 'Mine', href: '/work/inbox?view=mine', count: null, rows: failed<readonly ConversationRow[]>() }] }] }) },
    loading: { width: 'panel', render: () => <ConversationRailSkeleton rows={8} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => rail({ sections: [{ id: 'creators', label: 'Creator chats', lanes: [{ id: 'mine', label: LONG_NAME, href: '/work/inbox?view=mine', count: NINE_DIGITS, rows: ready<readonly ConversationRow[]>([conversation(0, { name: LONG_NAME })]) }] }] }) },
    arabic: { width: 'panel', roles: ['founder'], render: () => rail({ sections: [{ id: 'creators', label: 'Creator chats', lanes: [{ id: 'mine', label: 'Mine', href: '/work/inbox?view=mine', count: 1, rows: ready<readonly ConversationRow[]>([conversation(0, { name: ARABIC_NAME })]) }] }] }) },
    'no-data': { width: 'panel', roles: ['sales'], render: () => rail({ sections: [], foot: [], inbox: { id: 'inbox', label: 'Inbox', href: '/work/inbox?view=mine', count: null, rows: null } }) },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { clock, conversation } from '@/platform/kit/fixtures/messaging'
import { ConversationListItem, ConversationListItemSkeleton } from './conversation-list-item'

const href = '/work/inbox/c/conversation_0'

export default defineStories({
  id: 'messaging/inbox/conversation-list-item', layer: 'messaging', covers: ['04:conversation-list-item'],
  density: true,
  stories: {
    default: { width: 'panel', render: () => <ConversationListItem row={conversation(0)} href={href} /> },
    unread: { width: 'panel', render: () => <ConversationListItem row={conversation(0, { unread: 3 })} href={href} /> },
    'live-work': { width: 'panel', render: () => <ConversationListItem row={conversation(0, { unread: 2, late: true, clock: clock({ state: 'over' }) })} href={href} /> },
    draft: { width: 'panel', render: () => <ConversationListItem row={conversation(0, { has_draft: true })} href={href} /> },
    muted: { width: 'panel', render: () => <ConversationListItem row={conversation(0, { muted: true, unread: 4 })} href={href} /> },
    selected: { width: 'panel', render: () => <ConversationListItem row={conversation(0)} href={href} selected owner /> },
    client: { width: 'panel', render: () => <ConversationListItem row={conversation(0, { kind: 'client', name: 'Brand Co', who: BRAND_CO, channel: 'email' })} href={href} /> },
    'two-line': { width: 'panel', render: () => <ConversationListItem row={conversation(0, { unread: 1 })} form="two-line" href={href} /> },
    loading: { width: 'panel', render: () => <ConversationListItemSkeleton count={4} /> },
    'long-name': { width: 'panel', render: () => <ConversationListItem row={conversation(0, { name: LONG_NAME, preview: LONG_NAME, unread: NINE_DIGITS })} form="two-line" href={href} owner /> },
    arabic: { width: 'panel', render: () => <ConversationListItem row={conversation(0, { name: ARABIC_NAME, preview: ARABIC_LINE })} form="two-line" href={href} /> },
    'no-data': { width: 'panel', render: () => <ConversationListItem row={conversation(0, { kind: 'unknown', name: 'New number', handle: null, image: null, who: null, preview: null, last_at: null, owner: null, agent: null, about: null, campaign: null, client: null, clock: null })} form="two-line" href={href} /> },
  },
})

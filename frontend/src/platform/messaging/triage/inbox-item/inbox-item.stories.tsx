import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { clock, conversation } from '@/platform/kit/fixtures/messaging'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { InboxItemProps } from './inbox-item.types'
import { InboxItem, InboxItemSkeleton } from './inbox-item'

const item = (o: Partial<ConversationRow> = {}, props: Partial<InboxItemProps> = {}) => <InboxItem row={conversation(0, o)} href="/work/inbox/c/conversation_0" inline={['doneChat', 'snooze']} onVerb={() => undefined} {...props} />

export default defineStories({
  id: 'messaging/triage/inbox-item', layer: 'messaging', covers: ['04:inbox-item'],
  density: true,
  do: ['Replaces the rows of the old bell for chats, and the list of open call chats.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent'], render: () => item({ unread: 1 }) },
    read: { width: 'panel', render: () => item() },
    'client-reply': { width: 'panel', render: () => item({ badge: 'client_reply', kind: 'client', name: 'Brand Co', who: BRAND_CO, channel: 'email', unread: 1 }) },
    given: { width: 'panel', render: () => item({ badge: 'given', unread: 1 }) },
    draft: { width: 'panel', render: () => item({ badge: 'draft', agent_draft: true, unread: 1 }) },
    'back-from-snooze': { width: 'panel', render: () => item({ badge: 'back', back_from_snooze: true, unread: 1 }) },
    snoozed: { width: 'panel', render: () => item({ snoozed_until: at(3, '09:00') }) },
    'live-work': { width: 'panel', render: () => item({ unread: 2, clock: clock({ state: 'due_soon', due: fromNow(9) }) }) },
    late: { width: 'panel', render: () => item({ unread: 2, late: true, clock: clock({ state: 'duty', due: fromNow(-12), duty_told_at: fromNow(-12) }) }) },
    hidden: { width: 'panel', roles: ['account'], render: () => item({ preview: null, preview_hidden: 'Names an amount' }) },
    selected: { width: 'panel', render: () => item({}, { selected: true, owner: true }) },
    chosen: { width: 'panel', render: () => item({}, { chosen: true, onChoose: () => undefined }) },
    leaving: { width: 'panel', render: () => item({}, { leaving: 'done' }) },
    loading: { width: 'panel', render: () => <InboxItemSkeleton count={4} /> },
    'long-name': { width: 'panel', render: () => item({ name: LONG_NAME, preview: LONG_NAME, unread: NINE_DIGITS, about: { ...SUMMER_LAUNCH, name: LONG_NAME } }) },
    arabic: { width: 'panel', render: () => item({ name: ARABIC_NAME, preview: ARABIC_LINE }) },
    'no-data': { width: 'panel', render: () => item({ kind: 'unknown', name: 'New number', who: null, handle: null, image: null, preview: null, last_at: null, about: null, campaign: null, client: null, owner: null }) },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, failed, LONG_NAME, OMAR, ready, ref, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { agentNow, chatHeadProps, clock, conversation, conversationHead } from '@/platform/kit/fixtures/messaging'
import type { ConversationRow } from '@/platform/messaging/inbox/conversation-list-item'
import type { ConversationHead, CreatorChatHeaderProps } from './creator-chat-header.types'
import { CreatorChatHeader, CreatorChatHeaderSkeleton } from './creator-chat-header'

const head = (o: Partial<ConversationRow> = {}, props: Partial<CreatorChatHeaderProps> = {}) => <CreatorChatHeader {...chatHeadProps()} read={ready(conversationHead(o))} {...props} />

export default defineStories({
  id: 'messaging/inbox/creator-chat-header', layer: 'messaging', covers: ['04:creator-chat-header'],
  do: ['Replaces the header and the words of state of the open call chats.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent'], render: () => head() },
    applicant: { width: 'fill', roles: ['talent'], render: () => head({ about: ref('casting', 'Summer Launch evening'), agent: agentNow({ who: 'open_call' }) }) },
    'unknown-number': { width: 'fill', roles: ['talent'], render: () => <CreatorChatHeader {...chatHeadProps()} read={ready({ ...conversationHead({ kind: 'unknown', name: 'New number', who: null, handle: null, about: null, agent: null }), place: true })} onPlace={() => undefined} /> },
    'nobody-holds-it': { width: 'fill', roles: ['talent'], render: () => head({ owner: null }) },
    'live-work': { width: 'fill', roles: ['talent'], render: () => head({ clock: clock({ state: 'due_soon' }) }) },
    client: { width: 'fill', roles: ['account'], render: () => head({ kind: 'client', name: 'Brand Co', who: BRAND_CO, handle: null, agent: null, channel: 'email' }, { manager: OMAR, record: false }) },
    searching: { width: 'fill', roles: ['talent'], render: () => head({}, { search: 'thursday', found: 2 }) },
    loading: { width: 'fill', render: () => <CreatorChatHeaderSkeleton seed={conversation(0)} /> },
    failed: { width: 'fill', roles: ['talent'], render: () => <CreatorChatHeader {...chatHeadProps()} read={failed<ConversationHead>()} /> },
    'long-name': { width: 'fill', roles: ['talent'], render: () => head({ name: LONG_NAME, about: { ...SUMMER_LAUNCH, name: LONG_NAME } }) },
    arabic: { width: 'fill', roles: ['talent'], render: () => head({ name: ARABIC_NAME }) },
    'no-data': { width: 'fill', roles: ['talent'], render: () => head({ handle: null, about: null, owner: null, agent: null, clock: null, campaign: null, client: null }, { record: null }) },
  },
})

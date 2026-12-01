import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/inbox/agent-draft': () => import('@/platform/messaging/inbox/agent-draft/agent-draft.stories'),
  'messaging/inbox/agent-mark': () => import('@/platform/messaging/inbox/agent-mark/agent-mark.stories'),
  'messaging/inbox/agent-status': () => import('@/platform/messaging/inbox/agent-status/agent-status.stories'),
  'messaging/inbox/context-panel': () => import('@/platform/messaging/inbox/context-panel/context-panel.stories'),
  'messaging/inbox/conversation-list-item': () => import('@/platform/messaging/inbox/conversation-list-item/conversation-list-item.stories'),
  'messaging/inbox/conversation-rail': () => import('@/platform/messaging/inbox/conversation-rail/conversation-rail.stories'),
  'messaging/inbox/creator-chat-header': () => import('@/platform/messaging/inbox/creator-chat-header/creator-chat-header.stories'),
  'messaging/inbox/email-message': () => import('@/platform/messaging/inbox/email-message/email-message.stories'),
  'messaging/inbox/inbox-layout': () => import('@/platform/messaging/inbox/inbox-layout/inbox-layout.stories'),
  'messaging/inbox/whatsapp-message': () => import('@/platform/messaging/inbox/whatsapp-message/whatsapp-message.stories'),
  'messaging/inbox/window-state': () => import('@/platform/messaging/inbox/window-state/window-state.stories'),
}

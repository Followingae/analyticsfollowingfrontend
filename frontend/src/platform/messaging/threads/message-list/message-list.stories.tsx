import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, many } from '@/platform/kit/fixtures/core'
import { message, STREAM } from '@/platform/kit/fixtures/messaging'
import { MessageRow } from '@/platform/messaging/threads/message-row'
import type { MessageListProps, StreamItem } from './message-list.types'
import { MessageList, MessageListSkeleton } from './message-list'

const stream = (items: readonly StreamItem[], o: Partial<MessageListProps> = {}) => <MessageList label="Thread of Request 1042" items={items} row={(m, place) => <MessageRow message={m} follows={place.follows} landed={place.landed} />} older={{ state: 'all', onLoad: () => undefined }} firstUnread={null} {...o} />

export default defineStories({
  id: 'messaging/threads/message-list', layer: 'messaging', covers: ['04:message-list'],
  do: ['Replaces the stream of the open call chats and the thread of the creator sheet.'],
  stories: {
    default: { width: 'panel', render: () => stream(STREAM) },
    embedded: { width: 'panel', render: () => stream(STREAM, { form: 'embedded' }) },
    unread: { width: 'panel', render: () => stream(STREAM, { firstUnread: 'message_2' }) },
    linked: { width: 'panel', render: () => stream(STREAM, { at: 'message_1', newer: { state: 'more', onLoad: () => undefined } }) },
    'older-loading': { width: 'panel', render: () => stream(STREAM, { older: { state: 'loading', onLoad: () => undefined } }) },
    'older-failed': { width: 'panel', render: () => stream(STREAM, { older: { state: 'failed', onLoad: () => undefined } }) },
    'with-a-foot': { width: 'panel', render: () => stream(STREAM, { form: 'full', head: <span>Sara Haddad</span>, foot: <span>A draft waits</span> }) },
    many: { width: 'panel', render: () => stream(many(240, (i) => ({ is: 'message' as const, message: message(i) }))) },
    loading: { width: 'panel', render: () => <MessageListSkeleton /> },
    'long-name': { width: 'panel', render: () => stream([{ is: 'message', message: message(0, { body: LONG_NAME }) }]) },
    arabic: { width: 'panel', render: () => stream([{ is: 'message', message: message(0, { body: ARABIC_LINE }) }]) },
    'no-data': { width: 'panel', render: () => stream([]) },
  },
})

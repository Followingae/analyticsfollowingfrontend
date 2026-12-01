import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { broken, teammate, threadDefs, threadMessage } from '@/platform/kit/fixtures/messaging'
import type { RecordThreadProps } from './record-thread.types'
import { RecordThread, RecordThreadSkeleton } from './record-thread'

const thread = (o: Parameters<typeof threadDefs>[0] = {}, props: Partial<RecordThreadProps> = {}) => <RecordThread {...threadDefs(o)} noun="booking" onOpenEntry={() => undefined} onOpenDecision={() => undefined} {...props} />

export default defineStories({
  id: 'messaging/threads/record-thread', layer: 'messaging', covers: ['04:record-thread'],
  do: ['Replaces the single note fields that were written over: of creators, bookings, participants, deals, proposals and clients, and the notes of the old requests.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent'], render: () => thread() },
    entry: { width: 'panel', roles: ['founder'], render: () => thread({}, { form: 'entry', noun: 'request' }) },
    tab: { width: 'fill', roles: ['founder'], render: () => thread({}, { form: 'tab' }) },
    sheet: { width: 'panel', roles: ['founder'], render: () => thread({}, { form: 'sheet', focus: true }) },
    'earlier-note': { width: 'panel', roles: ['founder'], render: () => thread({ head: { earlier: [{ label: 'Stage note', body: 'Prefers evenings.', at: at(-40, '12:00'), by: teammate(1), changed_on: null }] } }) },
    'nobody-has-written': { width: 'panel', roles: ['founder'], render: () => thread({ head: { count: 0, wrote: [], earlier: [], about: [], decisions: [] }, messages: [] }) },
    unread: { width: 'panel', roles: ['founder'], render: () => thread({ head: { unread: 2, first_unread: 'message_2' } }) },
    linked: { width: 'panel', roles: ['founder'], render: () => thread({}, { at: 'message_1' }) },
    'no-write': { width: 'panel', roles: ['sales'], render: () => thread({ head: { blocked: { 'thread.write': 'Only people on this account can comment here' } } }) },
    loading: { width: 'panel', render: () => <RecordThreadSkeleton /> },
    failed: { width: 'panel', roles: ['founder'], render: () => <RecordThread {...threadDefs()} head={broken('thread-failed')} noun="booking" onOpenEntry={() => undefined} onOpenDecision={() => undefined} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => thread({ messages: [threadMessage(0, { author: teammate(0, { name: LONG_NAME }), body: LONG_NAME })] }) },
    arabic: { width: 'panel', roles: ['founder'], render: () => thread({ messages: [threadMessage(0, { author: teammate(0, { name: ARABIC_NAME }), body: ARABIC_LINE })] }) },
    'no-data': { width: 'panel', roles: ['founder'], render: () => thread({ head: { count: 1, wrote: [], earlier: [], about: [], decisions: [] }, messages: [threadMessage(0, { author: null, body: '', files: [], reactions: [] })] }) },
  },
})

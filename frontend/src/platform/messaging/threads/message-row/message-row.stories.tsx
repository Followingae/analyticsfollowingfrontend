import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, creatorRef, LONG_NAME, many, SARA } from '@/platform/kit/fixtures/core'
import { file } from '@/platform/kit/fixtures/domain'
import { delivery, entryLink, message, REACTIONS } from '@/platform/kit/fixtures/messaging'
import { MessageRow, MessageRowSkeleton } from './message-row'

export default defineStories({
  id: 'messaging/threads/message-row', layer: 'messaging', covers: ['04:message-row'],
  density: true,
  do: ['Replaces the bubbles of the open call chats and of the creator sheet, and the note rows of a client.'],
  stories: {
    default: { width: 'panel', render: () => <MessageRow message={message(0)} actions={<span>Actions</span>} /> },
    follows: { width: 'panel', render: () => <MessageRow message={message(1)} follows /> },
    'mentions-me': { width: 'panel', render: () => <MessageRow message={message(0, { mentionsMe: true })} /> },
    logged: { width: 'panel', render: () => <MessageRow message={message(0, { logged: entryLink(0) })} onOpenEntry={() => undefined} /> },
    reactions: { width: 'panel', render: () => <MessageRow message={message(0, { reactions: REACTIONS })} onReact={() => undefined} /> },
    files: { width: 'panel', render: () => <MessageRow message={message(0, { files: [file(0), file(5)] })} /> },
    edited: { width: 'panel', render: () => <MessageRow message={message(0, { edited: { at: at(0, '13:10'), versions: [{ body: 'The shoot is on Wednesday.', at: at(0, '13:00') }] } })} /> },
    deleted: { width: 'panel', roles: ['founder', 'talent'], render: () => <MessageRow message={message(0, { body: null, deleted: { by: 'their own', at: at(0, '13:10'), why: null, original: null } })} /> },
    creator: { width: 'panel', render: () => <MessageRow form="creator" message={message(0, { author: { is: 'creator', ref: creatorRef(0) }, origin: 'whatsapp' })} /> },
    agent: { width: 'panel', render: () => <MessageRow form="agent" message={message(0, { author: { is: 'agent', agent: 'campaign_manager' }, origin: 'whatsapp', caption: 'Drafted by CampaignManager, sent by Talent', delivery: delivery('read') })} /> },
    note: { width: 'panel', render: () => <MessageRow form="note" noteFor="CampaignManager" message={message(0)} /> },
    'hidden-amount': { width: 'panel', roles: ['account'], render: () => <MessageRow form="creator" message={message(0, { author: { is: 'creator', ref: creatorRef(0) }, body: null, hidden: 'This message names an amount. Talent and leadership can read it.' })} /> },
    sending: { width: 'panel', render: () => <MessageRow message={message(0, { delivery: delivery('sending') })} /> },
    'waiting-on-the-device': { width: 'panel', render: () => <MessageRow message={message(0, { waiting: true })} /> },
    failed: { width: 'panel', render: () => <MessageRow form="creator" message={message(0, { delivery: delivery('failed', 'WhatsApp refused it: outside the 24 hours, use a template') })} onWriteAgain={() => undefined} /> },
    landed: { width: 'panel', render: () => <MessageRow message={message(0)} landed focused /> },
    editing: { width: 'panel', render: () => <MessageRow message={message(0)} editing={<span>The field</span>} /> },
    loading: { width: 'panel', render: () => <MessageRowSkeleton count={3} /> },
    'long-name': { width: 'panel', render: () => <MessageRow message={message(0, { author: { is: 'person', ref: { ...SARA, name: LONG_NAME } }, body: many(14, () => LONG_NAME).join('\n') })} /> },
    arabic: { width: 'panel', render: () => <MessageRow message={message(0, { author: { is: 'creator', ref: { ...SARA, kind: 'creator', name: ARABIC_NAME } }, body: ARABIC_LINE })} /> },
    'no-data': { width: 'panel', render: () => <MessageRow message={message(0, { author: { is: 'gone', name: 'Somebody who left' }, body: null })} /> },
  },
})

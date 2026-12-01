import { defineStories } from '@/platform/kit/define'
import { creatorRef } from '@/platform/kit/fixtures/core'
import { entryLink, message, SEED } from '@/platform/kit/fixtures/messaging'
import { MessageActions } from './message-actions'

export default defineStories({
  id: 'messaging/threads/message-actions', layer: 'messaging', covers: ['04:message-actions'],
  waived: {
    loading: 'It draws what it was given and reads nothing.',
    'long-name': 'Its words are the verbs\'. Nobody types one.',
    arabic: 'Its words are the verbs\'. Nobody types one.',
  },
  stories: {
    default: { roles: ['founder', 'talent'], render: () => <MessageActions message={message(0)} recent={['thumbsUp', 'check', 'eye']} onReact={() => undefined} seed={SEED} link="/work/log/1042?m=message_0" onEdit={() => undefined} onDelete={() => undefined} /> },
    sheet: { width: 'panel', roles: ['founder'], render: () => <MessageActions form="sheet" message={message(0)} recent={['thumbsUp', 'heart', 'smile']} onReact={() => undefined} seed={SEED} link="/work/log/1042?m=message_0" onEdit={() => undefined} onDelete={() => undefined} onClose={() => undefined} /> },
    'of-somebody-else': { roles: ['founder'], render: () => <MessageActions message={message(1)} onReact={() => undefined} seed={SEED} link="/work/log/1042?m=message_1" onRemove={() => undefined} /> },
    'of-a-creator': { roles: ['talent'], render: () => <MessageActions message={message(0, { author: { is: 'creator', ref: creatorRef(0) } })} seed={SEED} link="/work/inbox/c/1?m=2" onUnread={() => undefined} /> },
    logged: { roles: ['founder'], render: () => <MessageActions message={message(0, { logged: entryLink(0) })} seed={SEED} onOpenEntry={() => undefined} link={null} onDelete={() => undefined} blocked="It was logged as Request 1042. Keep it." /> },
    'no-data': { roles: ['founder'], render: () => <MessageActions message={message(0, { author: { is: 'system' } })} seed={null} link={null} /> },
  },
})

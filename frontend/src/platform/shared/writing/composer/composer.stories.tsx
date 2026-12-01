import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, BRAND_CO, creatorRef, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { Composer } from './composer'

export default defineStories({
  id: 'shared/writing/composer', layer: 'shared', covers: ['04:composer'],
  waived: {
    loading: 'A composer reads nothing before it can be typed in. Its draft arrives into the field by itself.',
  },
  stories: {
    default: { width: 'panel', render: () => <Composer form="comment" label="Comment on this request" verb="comment" subject={SUMMER_LAUNCH} place="story:thread" onSend={async () => 'done'} /> },
    reply: { width: 'panel', render: () => <Composer form="reply" label="Reply to Sara Haddad" verb="sendReply" subject={creatorRef(0)} place="story:chat" max={1024} above={<span>Can reply for 6h</span>} onSend={async () => 'done'} /> },
    email: { width: 'panel', render: () => <Composer form="email" label="Email Brand Co" verb="emailClient" subject={BRAND_CO} place="story:email" fields={<span>Subject and recipients</span>} onSend={async () => 'cancelled'} /> },
    edit: { width: 'panel', render: () => <Composer form="edit" label="Edit your comment" verb="editComment" subject={SUMMER_LAUNCH} place={null} initial={{ text: 'Moved to Thursday.', files: [], mentions: [] }} onSend={async () => 'done'} onCancel={() => undefined} /> },
    offline: { width: 'panel', render: () => <Composer form="comment" label="Comment on this request" verb="comment" subject={SUMMER_LAUNCH} place="story:offline" offline="keeps" onSend={async () => 'held'} /> },
    'long-name': { width: 'panel', render: () => <Composer form="comment" label={LONG_NAME} verb="comment" subject={SUMMER_LAUNCH} place={null} initial={{ text: `${LONG_NAME} ${LONG_NAME} ${NINE_DIGITS}`, files: [], mentions: [] }} onSend={async () => 'done'} /> },
    arabic: { width: 'panel', render: () => <Composer form="comment" label="Comment on this request" verb="comment" subject={SUMMER_LAUNCH} place={null} initial={{ text: ARABIC_LINE, files: [], mentions: [] }} onSend={async () => 'done'} /> },
    'no-data': { width: 'panel', render: () => <Composer form="comment" label="Comment on this request" verb="comment" subject={null} place={null} blocked="Only people on this account can comment here" onSend={async () => 'not-done'} /> },
    phone: { width: 'panel', render: () => <Composer form="reply" label="Reply to Omar Khalil" verb="sendReply" subject={creatorRef(1)} place="story:phone" offline="waits" onSend={async () => 'not-done'} /> },
  },
})

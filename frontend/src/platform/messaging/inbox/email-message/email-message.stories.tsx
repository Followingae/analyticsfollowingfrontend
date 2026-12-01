import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, failed, loading, LONG_NAME, many, OMAR, ready, SARA } from '@/platform/kit/fixtures/core'
import { entryLink, mailFull, mailLine, SEED } from '@/platform/kit/fixtures/messaging'
import type { EmailMessageProps, MailFull } from './email-message.types'
import { EmailMessage, EmailMessageSkeleton, EmailRow } from './email-message'

const card = (o: Partial<MailFull> = {}, props: Partial<EmailMessageProps> = {}) => <EmailMessage line={mailLine(0)} read={ready(mailFull(o))} open onOpen={() => undefined} onReply={() => undefined} seed={SEED} link="/work/inbox/c/1?m=mail_0" {...props} />

export default defineStories({
  id: 'messaging/inbox/email-message', layer: 'messaging', covers: ['04:email-message'],
  do: ['Replaces the email rows of the desk.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => card() },
    collapsed: { width: 'panel', roles: ['account'], render: () => <EmailMessage line={mailLine(0)} read={null} open={false} onOpen={() => undefined} seed={SEED} link={null} unread /> },
    sent: { width: 'panel', roles: ['account'], render: () => card({ direction: 'out', sent_by: OMAR, approved_by: SARA }) },
    forwarded: { width: 'panel', roles: ['account'], render: () => card({ direction: 'forwarded', sent_by: OMAR }) },
    bounced: { width: 'panel', roles: ['account'], render: () => card({ direction: 'out', bounced: true, state: { state: 'failed', at: at(0, '11:21'), why: 'Mailbox full' } }) },
    'login-not-kept': { width: 'panel', roles: ['account'], render: () => card({ body: null, kept: false }) },
    logged: { width: 'panel', roles: ['account'], render: () => card({ logged: entryLink(0) }, { onOpenEntry: () => undefined }) },
    original: { width: 'panel', roles: ['founder'], render: () => card({ full_available: true }, { full: () => nothing('mail-original', { text: 'The original text.' }) }) },
    row: { width: 'panel', render: () => <EmailRow line={mailLine(0)} onOpen={() => undefined} /> },
    loading: { width: 'panel', render: () => <EmailMessageSkeleton /> },
    opening: { width: 'panel', roles: ['account'], render: () => card({}, { read: loading<MailFull>() }) },
    failed: { width: 'panel', roles: ['account'], render: () => card({}, { read: failed<MailFull>() }) },
    'long-name': { width: 'panel', roles: ['account'], render: () => card({ body: many(14, () => LONG_NAME).join('\n'), folded: LONG_NAME, subject: LONG_NAME }) },
    arabic: { width: 'panel', roles: ['account'], render: () => card({ subject: ARABIC_NAME, body: ARABIC_LINE }) },
    'no-data': { width: 'panel', roles: ['talent'], render: () => card({ subject: null, body: null, folded: null, cc: [], files: [], from_address: null }) },
  },
})

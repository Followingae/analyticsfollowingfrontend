import { defineStories } from '@/platform/kit/define'
import { NOW } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { PushNotification } from './push-notification'

const push = (title: string, body: string, done: string | null = null) => <PushNotification payload={{ title, body, url: '/work/log/1042', tag: 'log_entry:1042', at: NOW, n: 3, done }} />

export default defineStories({
  id: 'messaging/alerts/push-notification', layer: 'messaging', covers: ['04:push-notification'],
  do: ['The worker of the installed app shows it. This page documents what it says and what it never says.'],
  dont: ['Never an amount, a phone number, or what a client or a creator wrote.'],
  waived: {
    loading: 'A push arrives whole.',
  },
  stories: {
    default: { width: 'panel', render: () => push('Assigned: swap two creators', 'Brand Co, due Tue 15:00, from the Account Manager') },
    mentioned: { width: 'panel', render: () => push('Mentioned on Summer Launch', 'Brand Co, from Talent') },
    overdue: { width: 'panel', render: () => push('Overdue 2h: the shoot brief', 'Brand Co, due today 12:00', '1042') },
    done: { width: 'panel', render: () => push('Done: the shoot brief', 'Brand Co, by Talent') },
    'creator-chat': { width: 'panel', render: () => push('Sara Haddad on WhatsApp', 'Summer Launch') },
    'live-work': { width: 'panel', render: () => push('Waiting an hour: Sara Haddad', 'Summer Launch') },
    digest: { width: 'panel', render: () => push('Your digest is ready', '') },
    computer: { width: 'panel', render: () => <PushNotification device="computer" payload={{ title: 'Due soon: the shoot brief', body: 'Brand Co, due today 16:00', url: '/work/log/1042', tag: 'log_entry:1042', at: NOW, n: 3, done: '1042' }} /> },
    'long-name': { width: 'panel', render: () => push(`Assigned: ${LONG_NAME}`, LONG_NAME) },
    arabic: { width: 'panel', render: () => push(ARABIC_NAME, ARABIC_LINE) },
    'no-data': { width: 'panel', render: () => push('Assigned: the shoot brief', '') },
  },
})

import { defineStories } from '@/platform/kit/define'
import { fromNow } from '@/platform/kit/fixtures/clock'
import { replyWindow } from '@/platform/kit/fixtures/messaging'
import { WindowState } from './window-state'

export default defineStories({
  id: 'messaging/inbox/window-state', layer: 'messaging', covers: ['04:window-state'],
  do: ['Replaces the refusal that was shown only after a press.'],
  waived: {
    loading: 'It draws what it was given. The header that reads it draws the skeleton.',
    'long-name': 'Its words are ours and its times short.',
    arabic: 'Its words are ours and its times run left to right.',
  },
  stories: {
    default: { render: () => <WindowState windows={[replyWindow()]} /> },
    closing: { render: () => <WindowState windows={[replyWindow({ until: fromNow(95), last_in: fromNow(95 - 1_440) })]} /> },
    closed: { render: () => <WindowState windows={[replyWindow({ open: false, until: fromNow(-30), last_in: fromNow(-30 - 1_440) })]} /> },
    'not-known': { render: () => <WindowState windows={[replyWindow({ known: false, open: false, until: null, last_in: null })]} /> },
    'two-numbers': { render: () => <WindowState windows={[replyWindow(), replyWindow({ line: 'marketing', open: false, until: fromNow(-600) })]} /> },
    line: { width: 'panel', render: () => <WindowState form="line" windows={[replyWindow({ open: false, until: fromNow(-30) })]} onTemplate={() => undefined} /> },
    'no-template': { width: 'panel', render: () => <WindowState form="line" windows={[replyWindow({ open: false, until: fromNow(-30) })]} none /> },
    'no-data': { render: () => <WindowState windows={[]} /> },
  },
})

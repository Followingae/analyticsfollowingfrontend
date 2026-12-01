import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { digestLine, digestLog } from '@/platform/kit/fixtures/messaging'
import { MailFrame } from '@/platform/kit/mail-frame'
import type { DigestList, DigestLog } from './digest-log-block.types'
import { digestLogHtml } from './digest-log-block'

const mail = (o: Partial<DigestLog> = {}) => <MailFrame subject="Your day" from="team@example.com" to={['sara@example.com']} html={digestLogHtml(digestLog(o))} />
const NONE: DigestList = { lines: [], more: 0 }

export default defineStories({
  id: 'messaging/alerts/digest-log-block', layer: 'messaging', covers: ['04:digest-log-block'],
  do: ['The server sends it, inside the daily email of the team. This page holds its lists and their words beside the drawing.'],
  waived: {
    loading: 'An email arrives whole.',
  },
  stories: {
    default: { width: 'panel', render: () => mail() },
    leadership: { width: 'panel', render: () => mail({ team: { overdue: 6, oldest_days: 3 } }) },
    nothing: { width: 'panel', render: () => mail({ overdue: NONE, due_today: NONE, new_to_me: NONE, moved: NONE }) },
    'long-name': { width: 'panel', render: () => mail({ overdue: { lines: [digestLine(0, { title: LONG_NAME, client: LONG_NAME })], more: NINE_DIGITS } }) },
    arabic: { width: 'panel', render: () => mail({ overdue: { lines: [digestLine(0, { title: ARABIC_LINE, client: ARABIC_NAME })], more: 0 } }) },
    'no-data': { width: 'panel', render: () => mail({ overdue: { lines: [digestLine(0, { due: null })], more: 0 }, due_today: NONE, new_to_me: NONE, moved: NONE, held: [] }) },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { broken, entryDefs, quote, record } from '@/platform/kit/fixtures/messaging'
import { LogEntryPage, LogEntryPageSkeleton } from './log-entry-page'

export default defineStories({
  id: 'messaging/log/log-entry-page', layer: 'messaging', covers: ['04:log-entry-page'],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent'], render: () => <LogEntryPage {...entryDefs()} /> },
    'at-a-message': { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs()} at="message_1" /> },
    'wont-do': { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs({ state: 'wont_do', why_not: 'The venue is closed that week.' })} /> },
    brief: { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs({ brief_id: 'brief_1' })} body={<p>The brief</p>} /> },
    loading: { width: 'fill', render: () => <LogEntryPageSkeleton /> },
    failed: { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs()} entry={broken('entry-failed')} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs({ number: NINE_DIGITS, title: LONG_NAME, client: record('client', LONG_NAME) })} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs({ title: ARABIC_LINE, quotes: [quote(0, { text: ARABIC_LINE })] })} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <LogEntryPage {...entryDefs({ campaign: null, owner: null, due_at: null, labels: [], records: [], said: null, logged_by: null, quotes: [], files: [], last_change: null })} /> },
  },
})

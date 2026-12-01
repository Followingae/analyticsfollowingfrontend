import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { broken, entry, entryDefs, quote, record, teammate } from '@/platform/kit/fixtures/messaging'
import { LogEntryGlance, LogEntryPeek, LogEntryPeekSkeleton } from './log-entry-peek'

const peek = (o: Parameters<typeof entryDefs>[0] = {}) => <LogEntryPeek {...entryDefs(o)} href="/work/log/1042" tab="thread" onTab={() => undefined} onClose={() => undefined} />

export default defineStories({
  id: 'messaging/log/log-entry-peek', layer: 'messaging', covers: ['04:log-entry-peek'],
  surfaces: ['review'],
  do: ['Replaces the detail and the notes of the old requests.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => peek() },
    ask: { width: 'panel', roles: ['founder'], render: () => peek({ kind: 'ask', title: 'A price for two reels', my_take: 'Keep it under the last one.' }) },
    decision: { width: 'panel', roles: ['founder'], render: () => peek({ kind: 'decision', title: 'Agreed: two reels, no stories', state: null, owner: null, due_at: null, who: 'Noura Saeed, Brand Co' }) },
    'wont-do': { width: 'panel', roles: ['founder'], render: () => peek({ state: 'wont_do', why_not: 'The venue is closed that week.' }) },
    'read-only': { width: 'panel', roles: ['sales'], render: () => peek({ blocked: { 'log.write': 'Its owner, whoever logged it, the account team or leadership change this.', 'log.close': 'Its owner, whoever logged it, the account team or leadership change this.' } }) },
    history: { width: 'panel', roles: ['founder'], render: () => <LogEntryPeek {...entryDefs()} href="/work/log/1042" tab="history" onTab={() => undefined} onStep={() => undefined} onClose={() => undefined} /> },
    brief: { width: 'panel', roles: ['founder'], render: () => <LogEntryPeek {...entryDefs({ brief_id: 'brief_1' })} body={<p>The brief</p>} href="/work/log/1042" tab="thread" onTab={() => undefined} onClose={() => undefined} /> },
    glance: { width: 'panel', render: () => <LogEntryGlance quote="Can we move the shoot to Thursday?" /> },
    loading: { width: 'panel', render: () => <LogEntryPeekSkeleton seed={entry(0)} /> },
    failed: { width: 'panel', roles: ['founder'], render: () => <LogEntryPeek {...entryDefs()} entry={broken('entry-failed')} href="/work/log/1042" tab="thread" onTab={() => undefined} onClose={() => undefined} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => peek({ number: NINE_DIGITS, title: LONG_NAME, client: record('client', LONG_NAME), owner: teammate(0, { name: LONG_NAME }) }) },
    arabic: { width: 'panel', roles: ['founder'], render: () => peek({ title: ARABIC_LINE, quotes: [quote(0, { sender: ARABIC_NAME, text: ARABIC_LINE })] }) },
    'no-data': { width: 'panel', roles: ['founder'], render: () => peek({ campaign: null, owner: null, due_at: null, labels: [], records: [], said: null, logged_by: null, quotes: [], files: [], last_change: null }) },
  },
})

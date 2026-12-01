import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { briefDocument } from '@/platform/kit/fixtures/domain'
import { briefLine, entry, said } from '@/platform/kit/fixtures/messaging'
import type { BriefDocument } from '@/platform/shared/briefs/brief-review'
import { BriefInboxEntry, BriefInboxEntrySkeleton } from './brief-inbox-entry'

const brief = entry(0, { title: 'Summer Launch brief', brief_id: 'brief_1', said: said({ channel: 'brand_account', group: null }) })

export default defineStories({
  id: 'messaging/log/brief-inbox-entry', layer: 'messaging', covers: ['07:brief-inbox-entry'],
  density: true,
  surfaces: ['review'],
  do: ['Replaces the brief alert that reached people who could not act on it, and the briefs beside the old requests.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'account', 'talent'], render: () => <BriefInboxEntry entry={brief} line={briefLine()} href="/work/log/1042" /> },
    taken: { width: 'fill', roles: ['founder'], render: () => <BriefInboxEntry entry={entry(0, { ...brief, state: 'in_progress' })} line={briefLine({ state: 'received' })} href="/work/log/1042" /> },
    'asked-to-change': { width: 'fill', roles: ['founder'], render: () => <BriefInboxEntry entry={brief} line={briefLine({ asked: { text: 'Can we go live a week later?', at: at(0, '11:20') } })} href="/work/log/1042" /> },
    body: { width: 'panel', roles: ['founder', 'talent'], render: () => <BriefInboxEntry form="body" entry={brief} line={briefLine()} document={ready(briefDocument())} foot={<span>Start sourcing</span>} /> },
    loading: { width: 'fill', render: () => <BriefInboxEntrySkeleton count={2} /> },
    failed: { width: 'panel', roles: ['founder'], render: () => <BriefInboxEntry form="body" entry={brief} line={briefLine()} document={failed<BriefDocument>()} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <BriefInboxEntry entry={entry(0, { ...brief, title: LONG_NAME })} line={briefLine({ budgetCents: NINE_DIGITS * 100, sentBy: LONG_NAME, goLive: LONG_NAME })} href="/work/log/1042" /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <BriefInboxEntry entry={entry(0, { ...brief, title: ARABIC_LINE })} line={briefLine({ sentBy: ARABIC_NAME, goLive: ARABIC_LINE })} href="/work/log/1042" /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <BriefInboxEntry entry={entry(0, { ...brief, owner: null, due_at: null, said: null })} line={briefLine({ state: null, barter: null, budgetCents: null, platforms: [], goLive: null, sentBy: null, asked: null })} href="/work/log/1042" /> },
  },
})

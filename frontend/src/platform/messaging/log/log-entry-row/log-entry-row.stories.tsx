import { defineStories } from '@/platform/kit/define'
import { at, fromNow } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { entry, label, record, teammate } from '@/platform/kit/fixtures/messaging'
import { KINDS } from '@/platform/messaging/logging/kind-picker'
import { LogEntryRow, LogEntryRowSkeleton, LogGroupHead } from './log-entry-row'

const href = '/work/log/1042'

export default defineStories({
  id: 'messaging/log/log-entry-row', layer: 'messaging', covers: ['04:log-entry-row'],
  density: true,
  surfaces: ['review'],
  do: ['Replaces the rows of the old requests and the request block of a client.'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <LogEntryRow entry={entry(0)} href={href} onVerb={() => undefined} menu={<span>Menu</span>} /> },
    kinds: { width: 'fill', roles: ['founder'], render: () => <div>{KINDS.map((kind, i) => <LogEntryRow key={kind} entry={entry(i, { kind })} href={href} />)}</div> },
    states: { width: 'fill', roles: ['founder'], render: () => <div>{(['open', 'in_progress', 'waiting_on_client', 'done', 'wont_do'] as const).map((state, i) => <LogEntryRow key={state} entry={entry(i, { state, paused: state === 'waiting_on_client', why_not: state === 'wont_do' ? 'The venue is closed that week.' : null })} href={href} />)}</div> },
    'new-to-me': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { new_to_me: true, mine: true })} href={href} /> },
    'due-soon': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { due_at: fromNow(40), late_at: fromNow(40) })} href={href} /> },
    late: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { late: true, due_at: at(-2, '15:00'), late_at: at(-2, '15:00') })} href={href} /> },
    'no-owner': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { owner: null, due_at: null, late_at: null })} href={href} next="assign" onVerb={() => undefined} /> },
    chase: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(1, { late: true, due_at: at(-2, '15:00'), late_at: at(-2, '15:00') })} form="chase" href={href} onVerb={() => undefined} /> },
    nudged: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(1, { late: true, nudged_at: at(0, '10:20'), nudged_by: 'Account Manager' })} form="chase" next={null} href={href} /> },
    compact: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(2)} form="compact" href={href} /> },
    card: { width: 'panel', roles: ['founder'], render: () => <LogEntryRow entry={entry(3)} form="card" href={href} onStatus={() => undefined} onVerb={() => undefined} /> },
    'inside-a-campaign': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0)} inside="campaign" href={href} /> },
    'found-in-the-quote': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { hit: { where: 'quote', text: 'Can we move the shoot to Thursday?', by: null } })} href={href} /> },
    'waiting-on-the-device': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0)} href={href} waiting /> },
    selected: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0)} href={href} selected onSelect={() => undefined} /> },
    groups: { width: 'panel', render: () => <div className="flex flex-col gap-s2"><LogGroupHead by="client" of={BRAND_CO} count={7} /><LogGroupHead by="owner" word="No owner" count={2} /><LogGroupHead by="label" of={label(0)} count={3} /><LogGroupHead by="day" word="Today" count={4} /></div> },
    loading: { width: 'fill', render: () => <LogEntryRowSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { number: NINE_DIGITS, title: LONG_NAME, client: record('client', LONG_NAME), campaign: record('campaign', LONG_NAME), owner: teammate(0, { name: LONG_NAME }), comments: NINE_DIGITS, labels: [label(0), label(1), label(2)] })} href={href} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { title: ARABIC_LINE, client: record('client', ARABIC_NAME), owner: teammate(0, { name: ARABIC_NAME }) })} href={href} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <LogEntryRow entry={entry(0, { campaign: null, labels: [], owner: null, due_at: null, late_at: null, state: null, since: null, comments: null, has_quote: false, quote_hint: null, logged_by: null, said: null })} href={href} /> },
  },
})

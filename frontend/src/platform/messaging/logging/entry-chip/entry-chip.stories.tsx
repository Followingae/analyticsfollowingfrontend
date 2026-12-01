import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS, ref } from '@/platform/kit/fixtures/core'
import { entryLink, teammate } from '@/platform/kit/fixtures/messaging'
import { EntryChip } from './entry-chip'

export default defineStories({
  id: 'messaging/logging/entry-chip', layer: 'messaging', covers: ['04:entry-chip'],
  surfaces: ['review'],
  waived: {
    loading: 'It draws what it was given. What it stands in draws the skeleton.',
  },
  stories: {
    default: { render: () => <EntryChip entry={entryLink(0)} /> },
    mini: { render: () => <EntryChip entry={entryLink(0)} form="mini" onOpen={() => undefined} /> },
    logged: { render: () => <EntryChip entry={entryLink(0)} form="logged" /> },
    'by-its-name': { render: () => <EntryChip entry={ref('log_entry', 'Request 1042')} form="logged" onOpen={() => undefined} /> },
    states: { width: 'panel', render: () => <div className="flex flex-col items-start gap-s2">{(['open', 'in_progress', 'waiting_on_client', 'done', 'wont_do'] as const).map((state, i) => <EntryChip key={state} entry={entryLink(i, { state })} />)}</div> },
    late: { render: () => <EntryChip entry={entryLink(0, { late: true, due_at: at(0, '13:25') })} /> },
    note: { render: () => <EntryChip entry={entryLink(0, { kind: 'note', state: null, owner: null, due_at: null })} /> },
    'long-name': { render: () => <EntryChip entry={entryLink(0, { number: NINE_DIGITS, title: LONG_NAME, owner: teammate(0, { name: LONG_NAME }) })} /> },
    arabic: { render: () => <EntryChip entry={entryLink(0, { title: ARABIC_LINE, owner: teammate(0, { name: ARABIC_NAME }) })} /> },
    'no-data': { render: () => <EntryChip entry={entryLink(0, { state: null, owner: null, due_at: null })} /> },
  },
})

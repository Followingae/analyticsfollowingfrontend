import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { entry, record } from '@/platform/kit/fixtures/messaging'
import { LogSearch, LogSearchHit, LogSearchRow, LogSearchRowSkeleton } from './log-search'

const row = (o: Parameters<typeof entry>[1] = {}, text = 'shoot') => <LogSearchRow entry={entry(0, o)} text={text} href="/work/log/1042" onOpen={() => undefined} />

export default defineStories({
  id: 'messaging/log/log-search', layer: 'messaging', covers: ['04:log-search'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', render: () => <LogSearch label="Search the Log" value="shoot" onChange={() => undefined} found={4} page /> },
    'typed-filters': { width: 'panel', render: () => <LogSearch label="Search the Log" value="client:brand #shoot before:fri" onChange={() => undefined} onTyped={() => undefined} found={2} /> },
    number: { width: 'panel', render: () => <LogSearch label="Search the Log" value="1042" onChange={() => undefined} onNumber={() => undefined} found={1} /> },
    'on-a-record': { width: 'panel', render: () => <LogSearch label="Search this log" value="" onChange={() => undefined} scope="in Brand Co" /> },
    row: { width: 'panel', render: () => row() },
    hit: { width: 'panel', render: () => <LogSearchHit hit={{ where: 'comment', text: 'The shoot is on Thursday.', by: 'Talent' }} text="shoot" /> },
    'no-match': { width: 'panel', render: () => <LogSearch label="Search the Log" value="nothing like it" onChange={() => undefined} found={0} /> },
    loading: { width: 'panel', render: () => <div className="flex flex-col gap-s2"><LogSearch label="Search the Log" value="shoot" onChange={() => undefined} searching /><LogSearchRowSkeleton count={3} /></div> },
    'long-name': { width: 'panel', render: () => row({ number: NINE_DIGITS, title: LONG_NAME, client: record('client', LONG_NAME) }, 'summer') },
    arabic: { width: 'panel', render: () => row({ title: ARABIC_LINE, client: record('client', ARABIC_NAME) }, ARABIC_NAME) },
    'no-data': { width: 'panel', render: () => row({ owner: null, state: null, campaign: null }) },
  },
})

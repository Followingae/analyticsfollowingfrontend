import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { EntryStatusMenu } from './entry-status-menu'

export default defineStories({
  id: 'messaging/logging/entry-status-menu', layer: 'messaging', covers: ['04:entry-status-menu'],
  surfaces: ['review'],
  do: ['Replaces the two closing buttons of the old requests.'],
  waived: {
    loading: 'It draws what it was given. The sheet that reads it draws the skeleton.',
    'long-name': 'Its words are the map\'s. The reason a person types grows its own field.',
    arabic: 'Its words are the map\'s. The reason a person types keeps its own direction in its field.',
  },
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => <EntryStatusMenu state="open" late={false} since={at(-1, '10:00')} request row={{}} onMove={() => undefined} /> },
    states: { width: 'panel', roles: ['founder'], render: () => <div className="flex flex-col items-start gap-s2">{(['open', 'in_progress', 'waiting_on_client', 'done', 'wont_do'] as const).map((state) => <EntryStatusMenu key={state} state={state} late={false} since={at(-2, '10:00')} request row={{}} onMove={() => undefined} />)}</div> },
    late: { roles: ['founder'], render: () => <EntryStatusMenu state="in_progress" late since={at(-4, '10:00')} request={false} row={{ mine: true }} onMove={() => undefined} /> },
    segments: { width: 'panel', roles: ['founder'], render: () => <EntryStatusMenu state="open" late={false} since={at(0, '10:00')} request row={{}} form="row" onMove={() => undefined} /> },
    'read-only': { roles: ['talent'], render: () => <EntryStatusMenu state="open" late={false} since={null} request row={{ can: { 'log.write': 'no', 'log.close': 'no' } }} onMove={() => undefined} /> },
    'no-data': { roles: ['founder'], render: () => <EntryStatusMenu state={null} late={false} since={null} request={false} row={{}} onMove={() => undefined} /> },
  },
})

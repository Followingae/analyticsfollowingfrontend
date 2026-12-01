import { defineStories } from '@/platform/kit/define'
import { KindPicker } from './kind-picker'

export default defineStories({
  id: 'messaging/logging/kind-picker', layer: 'messaging', covers: ['04:kind-picker'],
  do: ['Replaces the client or internal switch of the old request dialog.'],
  waived: {
    loading: 'The five kinds are known before anything is read.',
    'long-name': 'Its words are the five of the list. Nobody types one.',
    arabic: 'Its words are the five of the list. Nobody types one.',
  },
  stories: {
    default: { render: () => <KindPicker label="Kind" value="request" onChange={() => undefined} /> },
    menu: { render: () => <KindPicker label="Change kind" form="menu" value="task" onChange={() => undefined} /> },
    filter: { render: () => <KindPicker label="Kind" form="filter" value={['request', 'ask']} onChange={() => undefined} /> },
    blocked: { render: () => <KindPicker label="Change kind" form="menu" value="decision" onChange={() => undefined} blocked="Its owner, whoever logged it, the account team or leadership change this." /> },
    working: { render: () => <KindPicker label="Change kind" form="menu" value="note" onChange={() => undefined} working="Saving" /> },
    'no-data': { render: () => <KindPicker label="Kind" form="filter" value={[]} onChange={() => undefined} /> },
  },
})

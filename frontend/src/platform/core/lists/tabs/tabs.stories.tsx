import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Tabs } from './tabs'

const TABS = [{ id: 'overview', label: 'Overview', body: () => <p>Overview</p> }, { id: 'content', label: 'Content', count: 3, body: () => <p>Content</p> }, { id: 'log', label: 'Log', count: null, body: () => <p>Log</p> }]

export default defineStories({
  id: 'core/lists/tabs', layer: 'core', covers: ['02:tabs'],
  waived: {
    loading: 'The tabs are drawn at once. A body that loads draws its own skeleton.',
    arabic: 'Tab labels are written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <Tabs label="Parts of the booking" tabs={TABS} value="overview" onChange={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <Tabs label={LONG_NAME} tabs={TABS.map((t) => ({ ...t, label: LONG_NAME, count: NINE_DIGITS }))} value="content" onChange={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <Tabs label="Parts of the booking" tabs={TABS.slice(0, 1)} value="overview" onChange={() => undefined} /> },
  },
})

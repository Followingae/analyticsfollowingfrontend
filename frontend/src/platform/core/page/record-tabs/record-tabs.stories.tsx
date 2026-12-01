import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { RecordTabs } from './record-tabs'

const TABS = [{ id: 'overview', label: 'Overview', href: '/work/campaigns/c1' }, { id: 'bookings', label: 'Bookings', href: '/work/campaigns/c1/bookings', count: 12 }, { id: 'content', label: 'Content', href: '/work/campaigns/c1/content', count: 3 }, { id: 'log', label: 'Log', href: '/work/campaigns/c1/log', count: null }]

export default defineStories({
  id: 'core/page/record-tabs', layer: 'core', covers: ['02:record-tabs'],
  waived: {
    loading: 'Tabs are static and are drawn at once. A count is left out until it is known.',
    arabic: 'Tab labels are written by us.',
  },
  stories: {
    default: { width: 'fill', render: () => <RecordTabs label="Parts of Summer Launch" tabs={TABS} at="bookings" /> },
    sheet: { width: 'panel', render: () => <RecordTabs label="Parts of the booking" tabs={TABS.slice(0, 3)} at="overview" form="sheet" /> },
    'long-name': { width: 'fill', render: () => <RecordTabs label={LONG_NAME} tabs={TABS.map((t) => ({ ...t, label: LONG_NAME, count: NINE_DIGITS }))} at="overview" /> },
    'no-data': { width: 'fill', render: () => <RecordTabs label="Parts of Summer Launch" tabs={TABS.slice(0, 1)} at="overview" /> },
  },
})

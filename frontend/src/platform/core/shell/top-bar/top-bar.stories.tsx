import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { TopBar } from './top-bar'

export default defineStories({
  id: 'core/shell/top-bar', layer: 'core', covers: ['02:top-bar'],
  waived: {
    loading: 'The bar stands at once. A record\'s name in the breadcrumb draws its own short skeleton.',
  },
  stories: {
    default: { width: 'fill', render: () => <TopBar breadcrumb={<p>Campaigns, Summer Launch</p>} search={<p>Search or jump to</p>} here={<p>2 here</p>} bell={<p>Bell</p>} account={<p>Account</p>} title="Summer Launch" /> },
    focus: { width: 'fill', render: () => <TopBar form="focus" back={<p>Campaigns</p>} steps={<p>Step 2 of 4</p>} close={{ label: 'Close', href: '/work/campaigns' }} /> },
    'long-name': { width: 'fill', render: () => <TopBar breadcrumb={<p>{LONG_NAME}</p>} title={LONG_NAME} account={<p>{LONG_NAME}</p>} /> },
    arabic: { width: 'fill', render: () => <TopBar breadcrumb={<p dir="auto">{ARABIC_NAME}</p>} title={ARABIC_NAME} /> },
    'no-data': { width: 'fill', render: () => <TopBar /> },
  },
})

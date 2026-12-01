import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Breadcrumb } from './breadcrumb'

export default defineStories({
  id: 'core/links/breadcrumb', layer: 'core', covers: ['02:breadcrumb'],
  stories: {
    default: { render: () => <Breadcrumb trail={[{ label: 'Deliver', href: null }, { label: 'Campaigns', href: '/work/campaigns' }]} here="Summer Launch" /> },
    loading: { render: () => <Breadcrumb trail={[{ label: 'Campaigns', href: '/work/campaigns' }]} here={null} /> },
    parent: { render: () => <Breadcrumb trail={[{ label: 'Campaigns', href: '/work/campaigns' }]} here="Summer Launch" form="parent" /> },
    'long-name': { width: 'panel', render: () => <Breadcrumb trail={[{ label: LONG_NAME, href: '/work/campaigns' }]} here={LONG_NAME} /> },
    arabic: { render: () => <Breadcrumb trail={[{ label: 'Lists', href: '/work/lists' }]} here={ARABIC_NAME} /> },
    'no-data': { render: () => <Breadcrumb trail={[]} here="Today" /> },
  },
})

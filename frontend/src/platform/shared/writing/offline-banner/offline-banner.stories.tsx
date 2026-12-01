import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { OfflineBanner } from './offline-banner'

export default defineStories({
  id: 'shared/writing/offline-banner', layer: 'shared', covers: ['04:offline-banner'],
  waived: {
    loading: 'It says whether there is a connection, which is known at once. It reads nothing.',
    arabic: 'Its sentence is ours and is written in English.',
  },
  stories: {
    default: { width: 'fill', render: () => <OfflineBanner state="offline" waiting={2} /> },
    back: { width: 'fill', render: () => <OfflineBanner state="back" waiting={0} saved={2} /> },
    plain: { width: 'fill', render: () => <OfflineBanner state="offline" waiting={0} form="plain" /> },
    'long-name': { width: 'fill', render: () => <OfflineBanner state="offline" waiting={NINE_DIGITS} /> },
    'no-data': { width: 'fill', render: () => <OfflineBanner state="online" waiting={0} /> },
    phone: { width: 'panel', render: () => <OfflineBanner state="offline" waiting={1} /> },
  },
})

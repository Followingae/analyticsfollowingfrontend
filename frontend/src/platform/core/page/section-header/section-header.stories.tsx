import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { SectionHeader } from './section-header'

export default defineStories({
  id: 'core/page/section-header', layer: 'core', covers: ['02:section-header'],
  waived: {
    loading: 'A heading is static text and is drawn at once. The count is left out until it is known.',
  },
  stories: {
    default: { width: 'panel', render: () => <SectionHeader title="Bookings" count={12} countKind="fact" trailing={<p>See all</p>} /> },
    'long-name': { width: 'panel', render: () => <SectionHeader title={LONG_NAME} count={NINE_DIGITS} countKind="fact" /> },
    arabic: { width: 'panel', render: () => <SectionHeader title={ARABIC_NAME} level={3} /> },
    'no-data': { width: 'panel', render: () => <SectionHeader title="Bookings" count={null} /> },
  },
})

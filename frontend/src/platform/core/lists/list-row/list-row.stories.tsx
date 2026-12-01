import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS, SARA } from '@/platform/kit/fixtures/core'
import { ListRow, ListRowSkeleton } from './list-row'

export default defineStories({
  id: 'core/lists/list-row', layer: 'core', covers: ['02:list-row'],
  density: true,
  stories: {
    default: { width: 'panel', render: () => <ListRow id="r1" href="/work/creators/c1" title="Sara Haddad" meta="Food and travel, Dubai" trailing={<span>2d</span>} menu={<span>Menu</span>} peek={SARA} /> },
    unread: { width: 'panel', render: () => <ListRow id="r2" href="/work/inbox?id=m1" title="Omar Khalil" meta="Can we move the shoot to Thursday? The venue is closed on Wednesday." lines={2} unread selected={false} onSelect={() => undefined} /> },
    loading: { width: 'panel', render: () => <ListRowSkeleton lines={1} leading count={3} /> },
    'long-name': { width: 'panel', render: () => <ListRow id="r3" href="/work/creators/c1" title={LONG_NAME} meta={LONG_NAME} trailing={<span>{NINE_DIGITS}</span>} /> },
    arabic: { width: 'panel', render: () => <ListRow id="r4" href="/work/creators/c1" title={<span dir="auto">{ARABIC_NAME}</span>} meta={<span dir="auto">{ARABIC_LINE}</span>} /> },
    'no-data': { width: 'panel', render: () => <ListRow id="r5" href={null} title="Sara Haddad" /> },
  },
})

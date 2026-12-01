import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { SortableItem, SortableRoot } from './sortable'

const ITEMS = [{ id: 'a', name: 'Reel' }, { id: 'b', name: 'Story' }, { id: 'c', name: 'Carousel' }]
const list = (items: readonly { id: string; name: string }[], label = 'Line items') => (
    <SortableRoot label={label} items={items} canDrop={() => true} onMove={() => undefined} announce={(item, to) => `${item.name}, moved to place ${to.index + 1} of ${to.of}`}>
      {items.map((i) => <SortableItem key={i.id} id={i.id} name={i.name} handle><span dir="auto">{i.name}</span></SortableItem>)}
    </SortableRoot>
  )

export default defineStories({
  id: 'core/lists/sortable', layer: 'core', covers: [],
  waived: {
    loading: 'It orders items that are already there. A list that loads draws its own skeleton.',
    'no-data': 'Without items it is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => list(ITEMS) },
    'long-name': { width: 'panel', render: () => list([{ id: 'a', name: LONG_NAME }, { id: 'b', name: LONG_NAME }], LONG_NAME) },
    arabic: { width: 'panel', render: () => list([{ id: 'a', name: ARABIC_NAME }, { id: 'b', name: 'Story' }]) },
  },
})

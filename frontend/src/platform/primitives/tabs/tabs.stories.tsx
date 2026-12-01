import { defineStories } from '@/platform/kit/define'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import type { TabsListProps } from './tabs.types'

const PARTS = [
  { value: 'overview', label: 'Overview', count: null, text: 'What this is about, in a few lines.' },
  { value: 'posts', label: 'Posts', count: 24, text: 'The posts stand here, newest first.' },
  { value: 'notes', label: 'Notes', count: 3, text: 'Three notes were written about it.' },
] as const
const Parts = ({ name, size, closed }: { name: string; size?: TabsListProps['size']; closed?: string }) => (
  <Tabs defaultValue="overview" className="w-[22rem] max-w-full rounded-card border border-line bg-surface px-inset-panel pb-inset-panel">
    <TabsList size={size} aria-label={name}>
      {PARTS.map((p) => <TabsTrigger key={p.value} value={p.value} disabled={p.value === closed}>{p.label}{p.count === null ? null : <span className="text-caption tabular-nums">{p.count}</span>}</TabsTrigger>)}
    </TabsList>
    {PARTS.map((p) => <TabsContent key={p.value} value={p.value} className="pt-s4 text-body text-ink-2">{p.text}</TabsContent>)}
  </Tabs>
)

export default defineStories({
  id: 'primitives/tabs', layer: 'primitives', covers: [],
  do: ['Use them for sections of one thing.', 'Name the list.', 'Keep to three in a sheet.'],
  dont: ['Never for places with an address of their own: those are links.', 'Never for switching how one thing is shown: that is a toggle group.'],
  stories: {
    default: {
      width: 'panel',
      play: [{ press: 'ArrowRight', expect: 'text=The posts stand here' }, { press: 'ArrowRight', expect: 'text=Three notes were written' }, { press: 'Home', expect: 'text=What this is about' }],
      render: () => <Parts name="Parts of a record" />,
    },
    page: { width: 'panel', render: () => <Parts name="Parts of a page" size="page" /> },
    disabled: { width: 'panel', render: () => <Parts name="Parts, one of them closed" closed="notes" /> },
  },
})

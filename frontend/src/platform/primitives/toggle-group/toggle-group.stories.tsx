import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const SPANS = ['7d', '30d', '90d', '12m'] as const
const KINDS = ['Photos', 'Videos', 'Stories'] as const

export default defineStories({
  id: 'primitives/toggle-group', layer: 'primitives', covers: [],
  do: ['Use it to switch how one thing is shown.', 'Name the group, and name every glyph that stands alone.', 'Keep to five options.'],
  dont: ['Never for going somewhere: that is a link or a tab.', 'Never for filters with counts.'],
  stories: {
    default: {
      play: [{ press: 'ArrowRight', expect: 'focus=Table' }, { press: 'Space', expect: 'focus=Table' }, { press: 'ArrowLeft', expect: 'focus=Grid' }],
      render: () => <ToggleGroup type="single" defaultValue="grid" aria-label="How the list is shown"><ToggleGroupItem value="grid">Grid</ToggleGroupItem><ToggleGroupItem value="table">Table</ToggleGroupItem></ToggleGroup>,
    },
    small: { render: () => <ToggleGroup type="single" size="sm" defaultValue="30d" aria-label="Period">{SPANS.map((s) => <ToggleGroupItem key={s} value={s}>{s}</ToggleGroupItem>)}</ToggleGroup> },
    icons: {
      render: () => (
        <ToggleGroup type="single" defaultValue="chart" aria-label="How the numbers are shown">
          <ToggleGroupItem kind="icon" value="chart" aria-label="Chart"><Glyph icon="chartColumn" /></ToggleGroupItem>
          <ToggleGroupItem kind="icon" value="list" aria-label="Layers"><Glyph icon="layers" /></ToggleGroupItem>
          <ToggleGroupItem kind="icon" value="days" aria-label="Calendar"><Glyph icon="calendar" /></ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    several: { render: () => <ToggleGroup type="multiple" defaultValue={['Photos', 'Stories']} aria-label="What is shown">{KINDS.map((k) => <ToggleGroupItem key={k} value={k}>{k}</ToggleGroupItem>)}</ToggleGroup> },
    disabled: {
      render: () => (
        <div className="flex flex-col gap-s4">
          <ToggleGroup type="single" defaultValue="grid" aria-label="How the list is shown, closed" disabled><ToggleGroupItem value="grid">Grid</ToggleGroupItem><ToggleGroupItem value="table">Table</ToggleGroupItem></ToggleGroup>
          <ToggleGroup type="single" defaultValue="30d" size="sm" aria-label="Period, one closed">{SPANS.map((s) => <ToggleGroupItem key={s} value={s} disabled={s === '12m'}>{s}</ToggleGroupItem>)}</ToggleGroup>
        </div>
      ),
    },
  },
})

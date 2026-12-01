import { defineStories } from '@/platform/kit/define'
import { ScrollArea, ScrollAreaBar, ScrollAreaCorner, ScrollAreaViewport } from './scroll-area'

const PEOPLE = ['Sara Haddad', 'Omar Khalil', 'Lina Aziz', 'Noura Saeed', 'Yousef Rahman'] as const
const ROWS = [1, 2, 3, 4].flatMap((round) => PEOPLE.map((name) => ({ id: `${name} ${round}`, text: `${name}, round ${round}` })))
const LANES = ['Asked', 'Guide sent', 'Booked', 'Visited', 'Posted', 'Checked'] as const

export default defineStories({
  id: 'primitives/scroll-area', layer: 'primitives', covers: [],
  do: ['Use it where a box scrolls inside a page: the lanes of a board, a long menu, the context of a thread.', 'Name what scrolls, so a screen reader says which list it is in.', 'Give the frame its size; the content decides the rest.', 'Stands in for components/ui/scroll-area.tsx in the console.'],
  dont: ['Never wrap a page in it: a page scrolls by itself.', 'Never put a list of thousands in it without the row window.'],
  waived: { disabled: 'A box that scrolls cannot be switched off: what it holds would be out of reach.' },
  stories: {
    default: {
      play: [{ press: 'End', expect: 'focus=Creators asked' }],
      render: () => (
        <ScrollArea type="always" className="h-[220px] w-[280px] max-w-full rounded-card border border-line bg-surface">
          <ScrollAreaViewport aria-label="Creators asked">
            <ul className="flex flex-col p-s2">{ROWS.map((r) => <li key={r.id} className="flex h-row-s items-center px-s3 text-body text-ink">{r.text}</li>)}</ul>
          </ScrollAreaViewport>
          <ScrollAreaBar />
        </ScrollArea>
      ),
    },
    across: {
      width: 'panel',
      render: () => (
        <ScrollArea type="always" className="w-full rounded-card border border-line bg-surface">
          <ScrollAreaViewport aria-label="Stages of Summer Launch">
            <ol className="flex gap-s3 p-s4">{LANES.map((lane) => <li key={lane} className="flex h-[120px] w-[200px] shrink-0 items-start rounded-control bg-fill p-s3 text-label text-ink">{lane}</li>)}</ol>
          </ScrollAreaViewport>
          <ScrollAreaBar orientation="horizontal" />
        </ScrollArea>
      ),
    },
    both: {
      render: () => (
        <ScrollArea type="always" className="h-[220px] w-[280px] max-w-full rounded-card border border-line bg-surface">
          <ScrollAreaViewport aria-label="Every round of Summer Launch">
            <ul className="flex w-[560px] flex-col p-s2">{ROWS.map((r) => <li key={r.id} className="flex h-row-s items-center px-s3 text-body text-ink">{`${r.text}, asked on Monday and answered on Thursday`}</li>)}</ul>
          </ScrollAreaViewport>
          <ScrollAreaBar />
          <ScrollAreaBar orientation="horizontal" />
          <ScrollAreaCorner />
        </ScrollArea>
      ),
    },
    hover: {
      render: () => (
        <ScrollArea className="h-[132px] w-[280px] max-w-full rounded-card border border-line bg-surface">
          <ScrollAreaViewport aria-label="Creators booked">
            <ul className="flex flex-col p-s2">{ROWS.slice(0, 8).map((r) => <li key={r.id} className="flex h-row-s items-center px-s3 text-body text-ink">{r.text}</li>)}</ul>
          </ScrollAreaViewport>
          <ScrollAreaBar />
        </ScrollArea>
      ),
    },
  },
})

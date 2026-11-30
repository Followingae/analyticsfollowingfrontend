import { defineStories } from '@/platform/kit/define'

const STEPS = [['s1', 4, 'w-s1', 'Glued: an icon and its label'], ['s2', 8, 'w-s2', 'Paired: a figure and its caption, a chip and a chip'], ['s3', 12, 'w-s3', 'A tight group: a face and a name, under a section header'], ['s4', 16, 'w-s4', 'Grouped: fields, a panel title and what is under it'], ['s5', 24, 'w-s5', 'Apart: tile and tile, the inside of a panel'], ['s6', 32, 'w-s6', 'From the page header to the page'], ['s7', 48, 'w-s7', 'From section to section'], ['s8', 64, 'w-s8', 'From band to band of a home']] as const
export default defineStories({
  id: 'foundations/kit/space', layer: 'foundations', covers: ['01:space-scale', '01:insets'], density: true,
  do: ['A larger gap says a new subject.', 'Use the three insets for a page, a panel and a row, and nothing else.'],
  dont: ['No gap typed by hand.', 'No box where a gap is enough.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s3" aria-labelledby="steps"><h2 id="steps" className="text-heading">Eight steps</h2><ul className="flex flex-col gap-s2">{STEPS.map(([name, px, w, text]) => <li key={name} className="flex items-center gap-s4"><span className="w-8 text-label">{name}</span><span className="w-8 text-caption text-ink-3 tabular-nums">{px}</span><span className="flex w-20"><span className={`h-4 rounded-[2px] bg-ink ${w}`} /></span><span className="text-small text-ink-2">{text}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="insets"><h2 id="insets" className="text-heading">Three insets</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">A page is inset by 48 from 1440, 32 from 1280, 24 from 768 and 16 below. A panel by 24, and by 16 when compact or on a phone. A row by 16 at its sides; its height comes from the density.</p>
            <div className="rounded-card border border-line bg-fill px-inset-page py-s6"><div className="flex flex-col gap-s4 rounded-card border border-line bg-surface p-inset-panel"><p className="text-body font-semibold">A panel in a page</p><div className="flex h-row items-center rounded-control bg-fill px-inset-row text-body">A row in a panel</div></div></div></section>
          <section className="flex flex-col gap-s3" aria-labelledby="flush"><h2 id="flush" className="text-heading">A list that runs to the edge</h2><div className="rounded-card border border-line bg-surface pt-inset-panel"><p className="px-inset-row text-body font-semibold">Waiting</p><ul className="pt-s3">{['Sara Haddad', 'Omar Khalil'].map((n) => <li key={n} className="flex h-row items-center border-t border-line px-inset-row text-cell">{n}</li>)}</ul></div></section>
        </div>
      ),
    },
  },
})

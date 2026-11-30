import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'

const RING = '[outline:2px_solid_var(--fp-focus)] [outline-offset:2px] [box-shadow:0_0_0_2px_var(--fp-surface),0_0_0_7px_var(--fp-focus-halo)]'
const PAIRS = [['Text', '4.5', 'ink, ink-2, ink-3 and every tone ink, on every ground and wash, plain, hovered and pressed'], ['Large figures', '3', 'from 24 pixels, and over a picture up to 43 percent of its height'], ['Edges and the ring', '3', 'line-strong, the focus ring and the edge of a lime shape, on every ground'], ['Dots', '3', 'of every tone, on paper and surface, and never without a word'], ['On lime, on ink, on a chip over a photo', '7', 'the label of a button is read first']] as const
const FORCED = ['A wash and a pill get a line in the colour of the text', 'The primary action is a system button', 'A selected row is outlined in the highlight colour', 'The focus ring is an outline, so the system draws it', 'A picture stays as it is']
export default defineStories({
  id: 'foundations/kit/focus', layer: 'foundations', covers: ['01:focus-ring', '01:hit-targets', '01:contrast-rules', '01:forced-colours'],
  do: ['Let the ring be drawn by itself: every element that can be focused has it.', 'In a list that clips, turn it inwards.', 'Give a small control a larger area to hit.'],
  dont: ['Never remove an outline.', 'Never a target under 24, or under 44 for a finger.', 'Never colour alone.'],
  stories: {
    default: {
      width: 'fill',
      play: [{ press: 'Tab', expect: 'focus=Second' }, { press: 'Tab', expect: 'focus=Close' }],
      render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s4" aria-labelledby="ring"><h2 id="ring" className="text-heading">The ring</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">A gap in the colour of the ground, two pixels of ink, and the halo. In dark two pixels of lime. Only for the keyboard, at once, and around the shape of the element.</p>
            <div className="flex flex-wrap items-center gap-s5"><button type="button" className="inline-flex h-control items-center rounded-full border border-line px-s4 text-label">First</button><button type="button" className="inline-flex h-control items-center rounded-full border border-line px-s4 text-label">Second</button><span className={`inline-flex h-control items-center rounded-full border border-line px-s4 text-label ${RING}`}>As it looks</span><span className={`inline-flex h-field w-48 items-center rounded-control border border-line-strong px-s3 text-body ${RING}`}>In a field</span></div></section>
          <section className="flex flex-col gap-s4" aria-labelledby="targets"><h2 id="targets" className="text-heading">Targets</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">24 at least, 32 with a mouse, 44 with a finger. What looks smaller has an area around it. Two of them keep 4 pixels between their areas.</p>
            <div className="flex items-center gap-s4"><button type="button" aria-label="Close" className="hit-area inline-flex size-6 items-center justify-center rounded-full [--hit:-10px] state-layer"><Glyph icon="x" /></button><span className="text-small text-ink-2">A disc of 24 with an area of 44</span></div></section>
          <section className="flex flex-col gap-s4" aria-labelledby="pairs"><h2 id="pairs" className="text-heading">Contrast</h2><ul className="flex flex-col">{PAIRS.map(([name, n, text]) => <li key={name} className="grid grid-cols-1 items-baseline gap-s1 border-b border-line py-s3 md:grid-cols-4"><span className="text-label">{name}</span><span className="text-small tabular-nums">{`${n} to 1`}</span><span className="text-small text-ink-2 md:col-span-2">{text}</span></li>)}</ul><p className="text-small text-ink-2">A check reads every pair from the tokens, in both themes, and stops a change that breaks one.</p></section>
          <section className="flex flex-col gap-s4" aria-labelledby="forced"><h2 id="forced" className="text-heading">More contrast, and forced colours</h2><ul className="flex list-disc flex-col gap-s2 ps-s5 text-body text-ink-2">{FORCED.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="flex flex-wrap items-center gap-s4"><span data-wash="" className="inline-flex h-chip items-center rounded-full bg-tone-good-wash px-s2 text-label text-tone-good-ink">Approved</span><span data-pill="" className="inline-flex h-chip items-center rounded-full bg-fill px-s2 text-label">Micro</span><span data-primary="" className="inline-flex h-control items-center rounded-full lime-layer px-s4 text-label">Save</span><span data-selected="true" className="inline-flex h-row-s items-center rounded-control bg-brand-wash px-s4 text-body">A selected row</span></div></section>
        </div>
      ),
    },
  },
})

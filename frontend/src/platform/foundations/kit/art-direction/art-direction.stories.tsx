import type { ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'

/** A drawn plate where a photo would stand: no face, no address. */
const Plate = () => <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden><rect width="300" height="400" fill="oklch(0.86 0.04 70)" /><circle cx="205" cy="120" r="62" fill="oklch(0.94 0.05 90)" /><path d="M0 300 110 190l70 70 50-40 70 80v100H0z" fill="oklch(0.62 0.06 190)" /><path d="M0 340 90 270l120 90 90-50v90H0z" fill="oklch(0.48 0.05 200)" /></svg>
const Mark = ({ n, name, text, children }: { n: number; name: string; text: string; children: ReactNode }) => (
  <li className="flex flex-col gap-s3"><div className="flex h-44 items-center justify-center rounded-card border border-line bg-surface p-s4">{children}</div><h2 className="text-label">{`${n}. ${name}`}</h2><p className="text-small text-ink-2">{text}</p></li>
)
const COLUMNS = [44, 62, 50, 78, 96]
export default defineStories({
  id: 'foundations/kit/art-direction', layer: 'foundations', covers: ['01:art-direction'],
  do: ['Let the creator be the picture and the number the headline.', 'Group with space, and with a hairline where space is not enough.', 'One primary action in lime in a view.'],
  dont: ['No gradients, glass, illustrations, confetti or tilt.', 'No card inside a card.', 'No block without data.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s6">
          <p className="max-w-(--fp-w-measure) text-body text-ink-2">A calm, nearly white field with white panels on it. Creators are the imagery, figures are the headlines, words are labels beside them. One colour is ours, the lime, and it is only ever a shape. Motion shows where something came from, or that a number changed.</p>
          <ol className="grid grid-cols-1 gap-s5 sm:grid-cols-2 xl:grid-cols-3">
            <Mark n={1} name="Creators are photo-led" text="A picture fills its frame and the figures stand over it, inside the scrim.">
              <div className="media-edge relative aspect-[3/4] h-full overflow-hidden rounded-card bg-fill"><Plate /><div className="absolute inset-x-0 bottom-0 flex h-full flex-col justify-end photo-scrim p-s3 text-on-photo"><span className="figure-l pb-s1">128K</span><span className="text-label">Sara Haddad</span></div></div>
            </Mark>
            <Mark n={2} name="Large tabular figures" text="The display cut of Inter, so a number always outranks the words around it."><div className="flex items-baseline gap-s2"><span className="figure-xl">4.2%</span><span className="text-caption text-ink-3">engagement</span></div></Mark>
            <Mark n={3} name="Lime as a shape" text="A pill to press, a check that was chosen, a dot that is unread. Never text, never a line."><span className="inline-flex h-control items-center rounded-full lime-layer px-s4 text-label" data-primary="">Create proposal</span></Mark>
            <Mark n={4} name="The brand pair" text="Ink outside, lime inside or around it: the ring of the focus, the tick of a choice."><span className="flex size-8 items-center justify-center rounded-control bg-lime text-on-lime lime-edge"><Glyph icon="check" weight="bold" /></span></Mark>
            <Mark n={5} name="The calm white field" text="One level of card, hairlines instead of boxes, a wider gap for a new subject."><div className="flex size-full flex-col justify-center gap-s2 rounded-control bg-paper p-s4"><span className="h-2 w-24 rounded-full bg-fill" /><span className="h-2 w-40 rounded-full bg-fill" /><span className="h-px w-full bg-line" /><span className="h-2 w-32 rounded-full bg-fill" /></div></Mark>
            <Mark n={6} name="Arrival, then stillness" text="Everything lands in one breath the first time a page opens. After that nothing moves by itself."><div className="flex h-full items-end gap-s2 border-b border-ink px-s2">{COLUMNS.map((h, i) => <svg key={h} width="20" height={h} aria-hidden><rect x="0.75" y="0.75" width="18.5" height={h} rx="4" fill={i === 4 ? 'var(--fp-ink)' : 'var(--fp-surface)'} stroke="var(--fp-ink)" strokeWidth="1.5" /></svg>)}</div></Mark>
          </ol>
        </div>
      ),
    },
  },
})

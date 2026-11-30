'use client'
import { useState, type CSSProperties } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { delayOf, DUR, LANDED_MS } from '@/platform/lib/motion/tokens'

const DURATIONS = [['instant', 'Colour, the layers, a press'], ['fast', 'Tooltips, menus, peeks, every exit'], ['base', 'Opening and closing, inserting, reordering, a dialog'], ['slow', 'A sheet, the arrival, a number that rolls, a chart that grows']] as const
const MOVES = [['A row or a tile', 'opacity and 8 or 12 pixels up, base, emphasis'], ['A row that leaves', 'opacity and 0.98, fast, standard; then the gap closes'], ['A reorder', 'travels to its place, base, standard'], ['A live row', 'from 8 pixels above, holds the wash for 1.2 s, fades, slow'], ['A sheet', 'in slow, out base, from the edge it lives on'], ['A dialog', '0.97 to 1, base, out fast'], ['A menu, a popover, a tooltip', '4 pixels away from its anchor, fast'], ['A press', '0.97 on buttons only'], ['A page', 'only the content fades in, fast']] as const
const delay = (i: number) => ({ '--wait': `${delayOf('tile', i)}s` }) as CSSProperties
function Arrival() {
  const [n, again] = useState(0)
  return (
    <div className="flex flex-col gap-s4">
      <button type="button" onClick={() => again((x) => x + 1)} className="inline-flex h-control w-fit items-center gap-s2 rounded-full border border-line px-s4 text-label state-layer"><Glyph icon="rotateCw" weight="medium" />Play again</button>
      <ul key={n} className="grid grid-cols-2 gap-s4 md:grid-cols-4">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <li key={i} style={delay(i)} className="h-20 rounded-card border border-line bg-surface [animation:fp-enter-tile_var(--fp-d-base)_var(--fp-ease-emphasis)_var(--wait)_backwards]" />)}</ul>
    </div>
  )
}
export default defineStories({
  id: 'foundations/kit/motion', layer: 'foundations', covers: ['01:motion-tokens', '01:choreography', '01:arrival', '01:reduced-motion'],
  do: ['Move transform and opacity, and colours for a state.', 'Let an exit be shorter than its enter.', 'Stagger the first arrival of a page, and nothing after it.'],
  dont: ['No springs, no parallax, no cross-fade of themes.', 'Nothing repeats, except the spinner, the sweep of a skeleton and the live dot.', 'No component asks whether things may move: calm is a value of the tokens.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s3" aria-labelledby="durations"><h2 id="durations" className="text-heading">Four durations, two curves</h2><ul className="flex flex-col">{DURATIONS.map(([name, text]) => <li key={name} className="flex items-center gap-s4 border-b border-line py-s3"><span className="w-20 text-label">{name}</span><span className="w-16 text-small tabular-nums">{`${DUR[name] * 1000} ms`}</span><span className="text-small text-ink-2">{text}</span></li>)}</ul><p className="max-w-(--fp-w-measure) text-body text-ink-2">Standard is for what changes in place, emphasis for what arrives.</p></section>
          <section className="flex flex-col gap-s3" aria-labelledby="moves"><h2 id="moves" className="text-heading">Where things come from</h2><ul className="flex flex-col">{MOVES.map(([name, text]) => <li key={name} className="grid grid-cols-1 items-baseline gap-s1 border-b border-line py-s3 md:grid-cols-3"><span className="text-label">{name}</span><span className="text-small text-ink-2 md:col-span-2">{text}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="arrival"><h2 id="arrival" className="text-heading">Arrival</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">{`Once per session and screen, only when the data is here within a second, never on a filter, a sort, a search, a refresh or Back. Everything has landed after ${LANDED_MS} ms.`}</p><Arrival /></section>
          <section className="flex flex-col gap-s3" aria-labelledby="calm"><h2 id="calm" className="text-heading">Calm</h2><p className="max-w-(--fp-w-measure) text-body text-ink-2">With the system setting or the switch in the account menu nothing travels, scales, rolls or repeats. Opacity and colours still answer, so a change is still seen.</p></section>
        </div>
      ),
    },
  },
})

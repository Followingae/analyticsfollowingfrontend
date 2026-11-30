import type { ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'

const Use = ({ name, text, children }: { name: string; text: string; children: ReactNode }) => (
  <li className="flex flex-col gap-s3 rounded-card border border-line bg-surface p-inset-panel"><div className="flex h-12 items-center">{children}</div><h2 className="text-label">{name}</h2><p className="text-small text-ink-2">{text}</p></li>
)
const NEVER = ['Text, in either theme', 'A line, an outline or an icon stroke on white', 'A status, a tone or a chart colour', 'A chip on a photo, which is white with ink text', 'The current step, which is ink with its number inverse', 'The active item of the menu, which is a white tab', 'Completion, which is the good tone', 'Anything larger than one tile']
export default defineStories({
  id: 'foundations/kit/lime', layer: 'foundations', covers: ['01:lime-shape-rule'],
  do: ['Give every lime shape on a light ground its edge, unless it is the primary button.', 'Put ink on it, always.'],
  dont: ['Never as text, border, ring or stroke.', 'Never disabled: an action that cannot be taken is not drawn.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s6">
          <p className="max-w-(--fp-w-measure) text-body text-ink-2">On white the lime has a contrast of 1.16, so it is a surface and never a mark. Ink on it has 15.4. These five places may use it, and nothing else does.</p>
          <ul className="grid grid-cols-1 gap-s5 sm:grid-cols-2 xl:grid-cols-3">
            <Use name="The primary action" text="One in a view. Hover mixes 8 percent ink, pressed 14."><button type="button" data-primary="" className="inline-flex h-control items-center gap-s2 rounded-full lime-layer px-s4 text-label"><Glyph icon="send" weight="medium" />Send for approval</button></Use>
            <Use name="Selection" text="Checkbox, radio, switch, the check on a chosen tile, the chosen day, the selected column."><span className="flex items-center gap-s4"><span className="flex size-[18px] items-center justify-center rounded-[5px] bg-lime text-on-lime lime-edge"><Glyph icon="check" size="glyph" weight="bold" /></span><span className="flex size-[18px] items-center justify-center rounded-full bg-lime lime-edge"><span className="size-2 rounded-full bg-on-lime" /></span><span className="flex h-5 w-9 items-center justify-end rounded-full bg-lime px-0.5 lime-edge"><span className="size-4 rounded-full border border-on-lime bg-(--fp-thumb)" /></span><span className="flex size-8 items-center justify-center rounded-full bg-lime text-on-lime text-label lime-edge">17</span></span></Use>
            <Use name="Focus" text="A halo around the ink ring in light, the ring itself in dark."><button type="button" className="inline-flex h-control items-center rounded-full border border-line px-s4 text-label [outline:2px_solid_var(--fp-focus)] [outline-offset:2px] [box-shadow:0_0_0_2px_var(--fp-surface),0_0_0_7px_var(--fp-focus-halo)]">Focused</button></Use>
            <Use name="Unread" text="Dots and counts of what nobody has opened yet."><span className="flex items-center gap-s4"><span className="size-2 rounded-full bg-lime lime-edge" /><span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 text-caption font-semibold text-on-lime lime-edge">3</span></span></Use>
            <Use name="Yours" text="A small dot before a state that waits for the person who looks at it."><span className="inline-flex h-chip items-center gap-s2 rounded-full bg-fill px-s2 text-label text-ink-2" data-wash=""><span className="size-1.5 rounded-full bg-lime [box-shadow:0_0_0_1px_var(--fp-ink)]" role="img" aria-label="Yours:" />To price</span></Use>
          </ul>
          <section className="flex flex-col gap-s3" aria-labelledby="never"><h2 id="never" className="text-heading">It is never</h2><ul className="grid grid-cols-1 gap-s2 md:grid-cols-2">{NEVER.map((t) => <li key={t} className="flex items-center gap-s2 text-body text-ink-2"><Glyph icon="x" size="row" />{t}</li>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="wash"><h2 id="wash" className="text-heading">The wash of a selected row</h2><div data-selected="true" className="flex h-row items-center gap-s3 rounded-control bg-brand-wash px-inset-row text-body"><span className="flex size-[18px] items-center justify-center rounded-[5px] bg-lime text-on-lime lime-edge"><Glyph icon="check" size="glyph" weight="bold" /></span>Omar Khalil<span className="text-caption text-ink-3">Micro</span></div></section>
        </div>
      ),
    },
  },
})

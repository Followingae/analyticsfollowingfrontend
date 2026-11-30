import type { CSSProperties, ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'

const layer = (name: string) => ({ '--layer': `linear-gradient(var(--fp-layer-${name}), var(--fp-layer-${name}))` }) as CSSProperties
const Row = ({ name, text, children }: { name: string; text: string; children: ReactNode }) => <li className="grid grid-cols-1 items-center gap-s3 border-b border-line py-s3 md:grid-cols-3"><span className="text-label">{name}</span><span className="text-small text-ink-2">{text}</span><span className="flex min-w-0">{children}</span></li>
const CELL = 'flex h-row w-full items-center gap-s3 rounded-control px-inset-row text-body'
const Names = () => <>Lina Aziz<span className="text-caption text-ink-3">Macro</span></>
export default defineStories({
  id: 'foundations/kit/states', layer: 'foundations', covers: ['01:state-layers'], density: true,
  do: ['Lay the layer over whatever is there: a row, a wash, a tile.', 'Say the reason when something cannot be pressed now.'],
  dont: ['No new colour for hover or pressed.', 'Never a spinner in place of a page.', 'Never draw an action a role can never take.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s6">
          <ul className="flex flex-col">
            <Row name="Rest" text="Nothing is laid over it."><div className={CELL}><Names /></div></Row>
            <Row name="Hover" text="Ink at 4 percent, light ink at 6 in dark. Only where a pointer can hover."><div style={layer('hover')} className={`${CELL} bg-(image:--layer)`}><Names /></div></Row>
            <Row name="Pressed" text="8 and 10 percent. Captions take the second ink."><div style={layer('pressed')} className={`${CELL} bg-(image:--layer)`}>Lina Aziz<span className="text-caption text-ink-2">Macro</span></div></Row>
            <Row name="Try it" text="The same layer on a real button."><button type="button" className={`${CELL} state-layer border border-line text-start dur-instant ease-standard`}><Names /></button></Row>
            <Row name="Selected" text="The wash, and the tick that says it without the colour."><div data-selected="true" className={`${CELL} bg-brand-wash`}><span className="flex size-[18px] items-center justify-center rounded-[5px] bg-lime text-on-lime lime-edge"><Glyph icon="check" size="glyph" weight="bold" /></span><Names /></div></Row>
            <Row name="Dragging" text="What is left behind is a ghost at 40 percent."><div className={`${CELL} border border-dashed border-line-strong`}><span aria-hidden className="h-2 w-32 rounded-full bg-ink opacity-40" /><span className="sr-only">Lina Aziz, being moved</span></div></Row>
            <Row name="Blocked" text="Only for now, and with the reason. It keeps the focus."><button type="button" aria-disabled="true" aria-describedby="why" className="inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink-3">Send brief</button><span id="why" className="self-center ps-s3 text-caption text-ink-3">Add the visit times</span></Row>
            <Row name="Working" text="The pressed label and a 14 pixel spinner. The width is locked."><button type="button" aria-busy="true" data-primary="" className="inline-flex h-control items-center gap-s2 rounded-full lime-layer px-s4 text-label"><span aria-hidden className="size-3.5 animate-[fp-spin_800ms_linear_infinite] rounded-full border-2 border-current border-t-transparent" />Sending</button></Row>
          </ul>
        </div>
      ),
    },
  },
})

import type { ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'

const STEPS = [
  ['text-display', 'display', '40 on 44, 600', 'A greeting, the name on a creator page. One on a page.', 'Good afternoon'], ['text-title', 'title', '28 on 34, 600', 'The name of a page or a record.', 'Summer Launch'], ['text-heading', 'heading', '18 on 24, 600', 'A dialog, a sheet, a section.', 'Who may approve this'],
  ['text-body', 'body', '14 on 22, 400', 'Text, descriptions, cells.', 'Three creators are waiting for their guide.'], ['text-reading', 'reading', '15 on 24, 400', 'Messages, quotes and the titles of the Log, and nothing else.', 'Could we move the visit to Thursday 17:00?'], ['text-small', 'small', '13 on 18, 400', 'The second line of a row, help under a field.', 'Posted by the creator'],
  ['text-label', 'label', '13 on 16, 500', 'Buttons, tabs, fields, column heads, chips.', 'Send for approval'], ['text-caption', 'caption', '12 on 16, 400', 'Times, axis labels, group labels.', 'Yesterday 16:10'],
] as const
const FIGURES = [['figure-xl', 'figure-xl', '44, 500', '128K'], ['figure-l', 'figure-l', '32, 500', '12.5K'], ['figure-m', 'figure-m', '22 on 24, 600', '4.2%'], ['figure-s', 'figure-s', '15 on 20, 600', '9,940']] as const
const Row = ({ name, size, text, children }: { name: string; size: string; text: string; children: ReactNode }) => (
  <li className="grid grid-cols-1 items-baseline gap-s2 border-b border-line py-s4 md:grid-cols-4"><span className="flex flex-col"><span className="text-label">{name}</span><span className="text-caption text-ink-3">{size}</span></span><span className="min-w-0 md:col-span-2">{children}</span><span className="text-small text-ink-2">{text}</span></li>
)
export default defineStories({
  id: 'foundations/kit/type', layer: 'foundations', covers: ['01:typeface', '01:type-scale'],
  do: ['One step is one whole decision: size, line, weight and tracking.', 'Emphasis is weight 500 or 600, or position.', 'Text a person typed stands in an element of its own inside the step.'],
  dont: ['No capitals for emphasis, no italics, nothing bolder than 600.', 'No size, line or tracking typed by hand.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section aria-labelledby="words"><h2 id="words" className="text-heading">Words</h2><ul className="flex flex-col">{STEPS.map(([cls, name, size, text, sample]) => <Row key={name} name={name} size={size} text={text}><span className={cls}>{sample}</span></Row>)}</ul></section>
          <section aria-labelledby="figures"><h2 id="figures" className="text-heading">Figures</h2><ul className="flex flex-col">{FIGURES.map(([cls, name, size, sample]) => <Row key={name} name={name} size={size} text="Tabular and lining. The display cut from 32 up."><span className={cls}>{sample}</span></Row>)}</ul></section>
          <section className="flex flex-col gap-s3" aria-labelledby="handles"><h2 id="handles" className="text-heading">Handles, ids and codes</h2><p className="text-body text-ink-2">Marked as a handle, so a face that has its own forms of l, I, 1 and 0 draws them here and nowhere else.</p><p className="text-body"><span className="type-handle">@lil_1IlO0</span></p></section>
          <section className="flex flex-col gap-s3" aria-labelledby="arabic"><h2 id="arabic" className="text-heading">Arabic</h2><p className="text-body text-ink-2">Its own face, 8 percent larger, with a taller line. A step stays a step: a title is a title, a caption is a caption. Nothing on the page is mirrored.</p>
            <p className="text-title"><bdi data-fp-user="">{'\u0633\u0627\u0631\u0629 \u062d\u062f\u0627\u062f'}</bdi></p><p className="text-body"><span data-fp-user="" dir="auto" className="block">{'\u0645\u0631\u062d\u0628\u0627\u060c \u0647\u0644 \u064a\u0645\u0643\u0646 \u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0645\u0648\u0639\u062f \u0625\u0644\u0649 \u064a\u0648\u0645 \u0627\u0644\u062e\u0645\u064a\u0633\u061f'}</span></p><p className="text-caption text-ink-3"><bdi data-fp-user="">{'\u0646\u0648\u0631\u0629 \u0633\u0639\u064a\u062f'}</bdi> approved this, Thu 17:00</p></section>
          <section className="flex flex-col gap-s3" aria-labelledby="dirham"><h2 id="dirham" className="text-heading">The Dirham sign</h2><p dir="ltr" className="figure-l inline-flex items-center gap-[0.12em]"><span className="dirham-sign" aria-hidden>{'\u20c3'}</span><span aria-hidden>24,000</span><span className="sr-only">24,000 dirhams</span></p></section>
        </div>
      ),
    },
    'long-name': { width: 'panel', render: () => <div className="flex flex-col gap-s3"><h2 className="line-clamp-2 text-title text-balance">Noura Saeed and Yousef Rahman with the Summer Launch spring collection</h2><p className="truncate text-body text-ink-2">Noura Saeed and Yousef Rahman with the Summer Launch spring collection, second part</p></div> },
  },
})

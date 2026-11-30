import type { CSSProperties } from 'react'
import { defineStories } from '@/platform/kit/define'

const at = (name: string) => ({ '--at': `var(--fp-${name})` }) as CSSProperties
const GROUNDS = [['paper', 'The page'], ['surface', 'Panels, tables and tiles at rest'], ['raised', 'A hovered tile, a bar that sticks'], ['overlay', 'Menus, sheets, dialogs, receipts'], ['fill', 'Tracks, wells, skeletons, initials']] as const
const INKS = [['ink', 'Titles, figures, text'], ['ink-2', 'Second lines and descriptions'], ['ink-3', 'Captions, times, placeholders']] as const
const REST = [['line', 'Structure. Never the only sign of a control'], ['line-strong', 'The edge of a field, a box, a switch'], ['lime', 'A shape, with on-lime on it'], ['brand-wash', 'A selected row'], ['focus', 'The ring'], ['focus-halo', 'Around the ring, light only'], ['lime-edge', 'Inside a lime shape, light only'], ['scrim', 'Behind a dialog'], ['scrim-sheet', 'Behind a sheet'], ['plate', 'Under a logo, white in both'], ['thumb', 'Of a switch, white in both'], ['on-photo', 'On a picture, the same in both'], ['on-lime', 'On the lime, the same in both']] as const
const CHANGED = [
  ['ink-3', 'light 0.535, dark 0.665', 'light 0.520, dark 0.690', 'captions on a hovered well'], ['line-strong', 'light 0.650, dark 0.560', 'light 0.640, dark 0.575', 'the edge of a field in a well'], ['warn dot', 'light 0.680', 'light 0.650', 'a dot on white'], ['good dot', 'light 0.630', 'light 0.620', 'a dot in a well'],
  ['ink-3 in a selected or pressed row', 'ink-3', 'ink-2', 'captions on the wash'], ['destructive button', 'white on the bad dot', 'ink-inverse on the bad ink', 'its label'], ['photo scrim', '0.55 only at 30 percent', '0.55 from 30 to 40 percent', 'a large figure up to 43 percent high'], ['chip over a photo', '0.56', '0.60', 'small text on a white picture'],
] as const
/** One theme on one element, whatever the page around it has. */
const Theme = ({ theme }: { theme: 'light' | 'dark' }) => (
  <section data-surface="console" data-fp-theme={theme} aria-label={theme === 'light' ? 'Light' : 'Dark'} className="flex min-w-0 flex-1 flex-col gap-s4 rounded-card border border-line bg-paper p-inset-panel text-ink">
    <h2 className="text-heading">{theme === 'light' ? 'Light' : 'Dark'}</h2>
    {GROUNDS.map(([name, text]) => (
      <div key={name} style={at(name)} className="flex flex-col gap-s1 rounded-control border border-line bg-(--at) p-s3">
        <p className="text-label">{name}</p><p className="text-caption text-ink-2">{text}</p>
        <p className="flex flex-wrap gap-s4 text-small"><span>Ink</span><span className="text-ink-2">Ink two</span><span className="text-ink-3">Ink three</span></p>
      </div>
    ))}
    <ul className="flex flex-col gap-s2">{INKS.map(([name, text]) => <li key={name} className="flex items-center gap-s3"><span style={at(name)} className="size-8 shrink-0 rounded-control bg-(--at)" /><span className="text-label">{name}</span><span className="text-caption text-ink-3">{text}</span></li>)}</ul>
    <ul className="grid grid-cols-1 gap-s2 sm:grid-cols-2">{REST.map(([name, text]) => <li key={name} className="flex min-w-0 items-center gap-s3"><span style={at(name)} className="size-8 shrink-0 rounded-control border border-line bg-(--at)" /><span className="flex min-w-0 flex-col"><span className="text-label">{name}</span><span className="text-caption text-ink-3">{text}</span></span></li>)}</ul>
  </section>
)
export default defineStories({
  id: 'foundations/kit/colour', layer: 'foundations', covers: ['01:colour-roles', '01:dark-mode'], surfaces: ['review', 'brief'],
  do: ['Name a role, such as surface or ink-3, and let the theme answer.', 'Use ink-inverse on ink, on-lime on lime and on-photo on a picture: the last two never flip.'],
  dont: ['Never a colour by its number, a palette name or a theme variant in a class.', 'Never status by a border.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <div className="flex flex-col gap-s5 md:flex-row"><Theme theme="light" /><Theme theme="dark" /></div>
          <section className="flex flex-col gap-s3" aria-labelledby="changed">
            <h2 id="changed" className="text-heading">Moved so that everything can be read</h2>
            <p className="max-w-(--fp-w-measure) text-small text-ink-2">Each of these was drawn with another value first and did not reach its ratio on one of the grounds it stands on: 4.5 for text, 3 for large figures, edges and dots.</p>
            <ul className="flex flex-col">{CHANGED.map(([name, was, is, why]) => <li key={name} className="grid grid-cols-1 items-baseline gap-s1 border-b border-line py-s3 text-small md:grid-cols-4"><span className="text-label">{name}</span><span className="text-ink-3">{`was ${was}`}</span><span>{`is ${is}`}</span><span className="text-ink-2">{why}</span></li>)}</ul>
          </section>
        </div>
      ),
    },
  },
})

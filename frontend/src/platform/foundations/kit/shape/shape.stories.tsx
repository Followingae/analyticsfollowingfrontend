import { defineStories } from '@/platform/kit/define'

const RADII = [['rounded-control', '10', 'Fields, tooltips, thumbnails, wells'], ['rounded-card', '16', 'Panels, tiles, menus, peeks, receipts'], ['rounded-sheet', '24', 'Dialogs, the command bar, the leading corners of a sheet'], ['rounded-full', 'round', 'Buttons, chips, faces, discs, bars']] as const
const LEVELS = [['Resting', 'border border-line bg-surface', 'A hairline and no shadow: panels, tables, tiles.'], ['Raised', 'bg-raised shadow-e1', 'A hovered tile, a head that sticks, a card in the hand.'], ['Overlay', 'bg-overlay shadow-e2', 'Menus, peeks, sheets, dialogs, receipts.']] as const
export default defineStories({
  id: 'foundations/kit/shape', layer: 'foundations', covers: ['01:radius', '01:elevation', '01:lines-surfaces'],
  do: ['A child inside a padded parent takes the radius of the parent less the padding, and at least 4.', 'A hairline inside only where structure needs one.'],
  dont: ['Never a border and a shadow at rest.', 'Never a card in a card: a group that needs a ground is a well.', 'A radius and a shadow never animate.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section className="flex flex-col gap-s4" aria-labelledby="corners"><h2 id="corners" className="text-heading">Corners</h2><ul className="grid grid-cols-1 gap-s5 sm:grid-cols-2 xl:grid-cols-4">{RADII.map(([cls, px, text]) => <li key={cls} className="flex flex-col gap-s2"><span className={`h-24 border border-line bg-surface ${cls}`} /><span className="text-label">{`${cls.slice(8)}, ${px}`}</span><span className="text-small text-ink-2">{text}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s4" aria-labelledby="nested"><h2 id="nested" className="text-heading">Nested corners</h2><div className="w-fit rounded-card border border-line bg-surface p-1.5"><div className="rounded-[10px] bg-fill px-s4 py-s2 text-body">A menu item: 16 less 6 is 10</div></div></section>
          <section className="flex flex-col gap-s4" aria-labelledby="levels"><h2 id="levels" className="text-heading">Levels</h2><ul className="grid grid-cols-1 gap-s6 md:grid-cols-3">{LEVELS.map(([name, cls, text]) => <li key={name} className={`flex h-32 flex-col justify-end gap-s1 rounded-card p-inset-panel ${cls}`}><span className="text-label">{name}</span><span className="text-small text-ink-2">{text}</span></li>)}</ul></section>
          <section className="flex flex-col gap-s4" aria-labelledby="layers"><h2 id="layers" className="text-heading">Paper, surface, well</h2><div className="rounded-card border border-line bg-paper p-inset-panel"><div className="flex flex-col gap-s4 rounded-card border border-line bg-surface p-inset-panel"><p className="text-body font-semibold">A panel</p><div className="rounded-control bg-fill p-s4 text-small text-ink-2">A well: a ground for a group, without a border</div><ul>{['One line between rows', 'None beside them'].map((t) => <li key={t} className="flex h-row-s items-center border-t border-line text-cell">{t}</li>)}</ul></div></div></section>
        </div>
      ),
    },
  },
})

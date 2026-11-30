import { defineStories } from '@/platform/kit/define'

const MEASURES = [['Table row', 52, 40, 56, 'h-row'], ['Head of a table', 40, 32, 40, 'h-row-head'], ['Row of two lines', 64, 52, 68, 'h-row-2'], ['Row of one line', 44, 36, 48, 'h-row-s'], ['Button', 36, 32, 44, 'h-control'], ['Small button', 32, 28, 44, 'h-control-sm'], ['Large button', 44, 44, 48, 'h-control-lg'], ['Field', 40, 32, 44, 'h-field'], ['Field in a bar', 36, 32, 44, 'h-field-sm'], ['Chip, tag, age', 24, 20, 24, 'h-chip'], ['Face in a row', 32, 24, 40, 'h-face-row']] as const
const PEOPLE = [['Sara Haddad', 'SH', '128K'], ['Omar Khalil', 'OK', '12.5K'], ['Lina Aziz', 'LA', '9,940']] as const
const Sample = ({ density }: { density: 'comfortable' | 'compact' }) => (
  <section data-fp-density={density} aria-label={density} className="flex min-w-0 flex-1 flex-col gap-s4 rounded-card border border-line bg-surface p-inset-panel">
    <h2 className="text-heading">{density === 'compact' ? 'Compact' : 'Comfortable'}</h2>
    <div className="flex flex-wrap items-center gap-s3"><span data-primary="" className="inline-flex h-control items-center rounded-full lime-layer px-s4 text-label">Add creators</span><span className="inline-flex h-control items-center rounded-full border border-line px-s4 text-label">Import</span><span className="inline-flex h-chip items-center rounded-full bg-fill px-s2 text-label text-ink-2">Micro</span></div>
    <div className="flex h-field items-center rounded-control border border-line-strong px-s3 text-body text-ink-3">Search creators</div>
    <ul className="flex flex-col">{PEOPLE.map(([name, two, n]) => <li key={name} className="flex h-row items-center gap-s3 border-t border-line px-cell text-cell"><span aria-hidden className="inline-flex size-face-row items-center justify-center rounded-full bg-fill text-caption text-ink-2">{two}</span><span className="flex-1 truncate">{name}</span><span className="tabular-nums">{n}</span></li>)}</ul>
  </section>
)
export default defineStories({
  id: 'foundations/kit/density', layer: 'foundations', covers: ['01:density'], density: true,
  do: ['Read a height, a padding and a cell size from the tokens.', 'One choice of a person for every page, and for tables where they stand.'],
  dont: ['No component asks which density it is in.', 'Type does not shrink, except in table cells.', 'A finger always gets the touch column.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <div className="flex flex-col gap-s5 md:flex-row"><Sample density="comfortable" /><Sample density="compact" /></div>
          <section className="flex flex-col gap-s3" aria-labelledby="measures"><h2 id="measures" className="text-heading">Measures</h2>
            <ul className="flex flex-col">{MEASURES.map(([name, a, b, c, cls]) => <li key={name} className="grid grid-cols-2 items-center gap-s3 border-b border-line py-s2 text-small md:grid-cols-5"><span className="text-label">{name}</span><span className="tabular-nums">{`comfortable ${a}`}</span><span className="tabular-nums">{`compact ${b}`}</span><span className="tabular-nums">{`touch ${c}`}</span><span className={`w-16 rounded-control bg-fill ${cls}`} /></li>)}</ul></section>
        </div>
      ),
    },
  },
})

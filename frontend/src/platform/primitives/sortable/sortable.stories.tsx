'use client'
import { useState } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { SortableHandle, SortableItem, SortableList, SortableRoot } from './sortable'
import type { SortableMove, SortableWords } from './sortable.types'

type Lists = Readonly<Record<string, readonly string[]>>
const NAMES: Readonly<Record<string, string>> = { sara: 'Sara Haddad', omar: 'Omar Khalil', lina: 'Lina Aziz', noura: 'Noura Saeed', yousef: 'Yousef Rahman' }
const LANES: Readonly<Record<string, string>> = { shortlist: 'Shortlist', asked: 'Asked', confirmed: 'Confirmed' }
const ORDER = ['shortlist', 'asked', 'confirmed'] as const
const name = (id: string): string => NAMES[id] ?? id
const place = (p: { index: number; count: number }): string => `place ${p.index + 1} of ${p.count}`
/** The sentences of a story. In the product they are the caller's, with the names of its own things. */
const words = (lanes: boolean): SortableWords => ({
  instructions: 'Press Space to pick up. Move with the arrow keys. Press Space again to put down, or Escape to leave it where it was.',
  role: 'movable item',
  lifted: (id, at) => `Picked up ${name(id)}, ${place(at)}.`,
  over: (m) => (lanes ? `${name(m.id)}, ${LANES[m.to.list] ?? m.to.list}, ${place(m.to)}.` : `${name(m.id)}, ${place(m.to)}.`),
  refused: (m) => `${name(m.id)} cannot go to ${LANES[m.to.list] ?? m.to.list}.`,
  dropped: (m) => (lanes ? `${name(m.id)}, moved to ${LANES[m.to.list] ?? m.to.list}, ${place(m.to)}.` : `${name(m.id)}, moved to ${place(m.to)}.`),
  cancelled: (id, at) => `${name(id)} is back at ${place(at)}.`,
})
const ONE = words(false), MANY = words(true)
/** The lists after a move: taken out where it stood, put in where it landed. */
function apply(lists: Lists, m: SortableMove): Lists {
  const rest = (lists[m.from.list] ?? []).filter((x) => x !== m.id), into = m.from.list === m.to.list ? [...rest] : [...(lists[m.to.list] ?? [])]
  into.splice(m.to.index, 0, m.id)
  return m.from.list === m.to.list ? { ...lists, [m.to.list]: into } : { ...lists, [m.from.list]: rest, [m.to.list]: into }
}
const ROW = 'flex h-row items-center gap-s3 rounded-control border border-line bg-surface px-s3 text-body'
const GRIP = 'inline-flex size-control-sm shrink-0 items-center justify-center rounded-control text-ink-2 state-layer aria-disabled:text-ink-3'
const Row = ({ id }: { id: string }) => <div className={`${ROW} shadow-e2`}><span className="inline-flex size-control-sm items-center justify-center text-ink-2"><Glyph icon="gripVertical" /></span><span className="truncate">{name(id)}</span></div>

/** One list, moved by a handle. The item stays in the list at 40 percent as the mark of where it lands, and a copy follows the pointer. */
function Column({ fixed = [] }: { fixed?: readonly string[] }) {
  const [lists, setLists] = useState<Lists>({ people: ['sara', 'omar', 'lina', 'noura', 'yousef'] }), people = lists['people'] ?? []
  return (
    <div className="flex flex-col gap-s3">
      <p className="text-small text-ink-2">{`Order: ${people.map(name).join(', ')}`}</p>
      <SortableRoot announce={ONE} onMove={(m) => setLists((was) => apply(was, m))} overlay={(id) => <Row id={id} />}>
        <SortableList id="people" items={people} role="list" aria-label="People in order" className="flex flex-col gap-s2">
          {people.map((id) => (
            <SortableItem key={id} id={id} disabled={fixed.includes(id)} role="listitem" className={`${ROW} data-[dragging]:opacity-40 data-[disabled]:bg-fill`}>
              <SortableHandle aria-label={`Move ${name(id)}`} className={GRIP}><Glyph icon="gripVertical" /></SortableHandle>
              <span className="truncate">{name(id)}</span>
              {fixed.includes(id) ? <span className="ms-auto text-caption text-ink-3">Keeps its place</span> : null}
            </SortableItem>
          ))}
        </SortableList>
      </SortableRoot>
    </div>
  )
}
/** Three lists. A card is held as a whole by pointer and finger; the button on it is the keyboard way, as a menu is in the product. Nothing goes back from Confirmed to Shortlist. */
function Lanes() {
  const [lists, setLists] = useState<Lists>({ shortlist: ['sara', 'omar', 'lina'], asked: ['noura'], confirmed: ['yousef'] })
  const next = (id: string, from: string) => { const to = ORDER[ORDER.indexOf(from as (typeof ORDER)[number]) + 1]; if (to !== undefined) setLists((was) => apply(was, { id, from: { list: from, index: 0, count: 0 }, to: { list: to, index: (was[to] ?? []).length, count: 0 } })) }
  return (
    <SortableRoot announce={MANY} canDrop={(m) => !(m.from.list === 'confirmed' && m.to.list === 'shortlist')} onMove={(m) => setLists((was) => apply(was, m))} overlay={(id) => <div className={`${ROW} shadow-e2`}>{name(id)}</div>}>
      <div className="grid grid-cols-1 gap-s4 md:grid-cols-3">
        {ORDER.map((lane) => (
          <section key={lane} aria-label={LANES[lane]} className="flex flex-col gap-s2">
            <h2 className="text-label">{`${LANES[lane] ?? lane} (${(lists[lane] ?? []).length})`}</h2>
            <SortableList id={lane} items={lists[lane] ?? []} role="list" aria-label={`${LANES[lane] ?? lane} cards`} className="flex min-h-40 flex-col gap-s2 rounded-card border border-line bg-fill p-s2 data-[over]:bg-brand-wash data-[refused]:opacity-40">
              {(lists[lane] ?? []).map((id) => (
                <SortableItem key={id} id={id} grip="self" role="listitem" className={`${ROW} justify-between data-[dragging]:opacity-40 data-[over]:border-ink`}>
                  <span className="truncate">{name(id)}</span>
                  {lane === 'confirmed' ? null : <button type="button" aria-label={`Move ${name(id)} to the next list`} className={GRIP} onClick={() => next(id, lane)}><Glyph icon="arrowRight" /></button>}
                </SortableItem>
              ))}
            </SortableList>
          </section>
        ))}
      </div>
    </SortableRoot>
  )
}
/** A grid without a copy: the tile itself travels and its neighbours make room. */
function Tiles() {
  const [lists, setLists] = useState<Lists>({ tiles: ['sara', 'omar', 'lina', 'noura', 'yousef'] }), tiles = lists['tiles'] ?? []
  return (
    <SortableRoot announce={ONE} onMove={(m) => setLists((was) => apply(was, m))}>
      <SortableList id="tiles" items={tiles} layout="grid" role="list" aria-label="Tiles in order" className="grid grid-cols-2 gap-s3 md:grid-cols-4">
        {tiles.map((id) => (
          <SortableItem key={id} id={id} role="listitem" className="flex aspect-square flex-col justify-between rounded-card border border-line bg-surface p-s3 text-body data-[dragging]:shadow-e2">
            <SortableHandle aria-label={`Move ${name(id)}`} className={GRIP}><Glyph icon="gripVertical" /></SortableHandle>
            <span className="truncate">{name(id)}</span>
          </SortableItem>
        ))}
      </SortableList>
    </SortableRoot>
  )
}
export default defineStories({
  id: 'primitives/sortable', layer: 'primitives', covers: [],
  do: ['Load the folder when a list first needs it: every export is a component.', 'Write every sentence of announce with the names of the things, and say the place as "2 of 9".', 'Change your lists in onMove, or after the server has answered. Nothing moves by itself.', 'Give every drag a menu or a button that does the same.'],
  dont: ['Never hold a card as a whole and expect keys: that grip has no tab stop. Keys belong to a handle.', 'Never set a style on an item: where it travels is the only thing its style carries.', 'Never let Escape close a sheet while a thing is held: onLift and onSettle say when.'],
  stories: {
    default: {
      width: 'panel', render: () => <Column />,
      play: [{ press: 'Space', expect: 'text=Picked up Sara Haddad, place 1 of 5.' }, { press: 'ArrowDown', expect: 'text=Sara Haddad, place 2 of 5.' }, { press: 'Space', expect: 'text=Order: Omar Khalil, Sara Haddad' }],
    },
    disabled: { width: 'panel', render: () => <Column fixed={['omar', 'noura']} /> },
    lanes: { width: 'fill', render: () => <Lanes /> },
    tiles: { width: 'panel', render: () => <Tiles /> },
  },
})

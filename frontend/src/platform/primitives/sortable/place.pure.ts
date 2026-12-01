import type { SortableMove, SortablePlace } from './sortable.types'

/** What the engine knows of a thing under the pointer: an item with its list and its neighbours, or the box of a list itself. */
export type Spot = { kind: 'item'; list: string; index: number; count: number } | { kind: 'list'; list: string; count: number }
const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
/** The id the box of a list is known by to the engine, so a list and an item may carry the same id. */
export const boxId = (list: string): string => `list:${list}`
/** Reads what a draggable or a droppable carries. An item carries the engine's own record (its list, its index, its neighbours); the box of a list carries ours. */
export function spotOf(data: unknown): Spot | null {
  if (!isRec(data)) return null
  const s = data['sortable'], box = data['box']
  if (isRec(s) && (typeof s['containerId'] === 'string' || typeof s['containerId'] === 'number') && typeof s['index'] === 'number' && s['index'] >= 0 && Array.isArray(s['items'])) return { kind: 'item', list: String(s['containerId']), index: s['index'], count: s['items'].length }
  if (isRec(box) && typeof box['list'] === 'string' && typeof box['count'] === 'number') return { kind: 'list', list: box['list'], count: box['count'] }
  return null
}
/** Where a thing would land. In its own list it takes the place of the item it stands over; in another it goes before that item, or to the end when it stands over the list itself. */
export function moveOf(id: string, from: Spot | null, over: Spot | null): SortableMove | null {
  if (from === null || from.kind !== 'item') return null
  const start: SortablePlace = { list: from.list, index: from.index, count: from.count }
  if (over === null) return null
  if (over.list === from.list) return { id, from: start, to: over.kind === 'item' ? { list: over.list, index: over.index, count: from.count } : start }
  return { id, from: start, to: { list: over.list, index: over.kind === 'item' ? over.index : over.count, count: over.count + 1 } }
}
export const changed = (m: SortableMove): boolean => m.from.list !== m.to.list || m.from.index !== m.to.index
/** True when an engine's own "no transition" was given: it writes a duration of nothing. */
export const still = (transition: string | undefined): boolean => transition === undefined || /(?:^|\s)0m?s(?:\s|$)/.test(transition)

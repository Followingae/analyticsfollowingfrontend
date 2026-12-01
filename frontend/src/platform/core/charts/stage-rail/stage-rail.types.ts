import type { StateMap } from '@/platform/state/define'

/** Where many records stand: one pill of segments in the map's order, each as wide as its count (a stage with none keeps a sliver),
 *  and, as a ribbon, a cell per stage with its number that filters what is under it. No records: not drawn. */
export interface StageRailProps<S extends string = string> {
  map: StateMap<S>
  counts: Readonly<Partial<Record<NoInfer<S>, number>>>
  /** What is counted, for its summary: "12 creators confirmed, 3 late". */
  noun: { one: string; many: string }
  form?: 'rail' | 'ribbon' | 'both'
  /** The stage the list under it is filtered to. */
  selected?: NoInfer<S> | null
  /** Given: a cell of the ribbon can be pressed. null: the filter is taken away. */
  onSelect?: (state: S | null) => void
}
export interface StageRailSkeletonProps { form?: 'rail' | 'ribbon' | 'both' }

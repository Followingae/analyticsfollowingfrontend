import type { StateMap } from '@/platform/state/define'

/** Where one record stands: equal segments in the map's order, the present one ink with its number, the ones behind it good. A late one takes the bad tone.
 *  A state that ends off the path (dropped, rejected) greys the bar and its chip stands beside it. */
export interface StageBarProps<S extends string = string> {
  map: StateMap<S>
  state: string | null
  late?: boolean
  /** inline: in a row, with the stage's word. full: in a header, with "3 of 8". */
  form?: 'inline' | 'full'
  /** The states that make the path, in order, where it is not the whole map. */
  path?: readonly NoInfer<S>[]
  /** When each stage was reached: with these it is a rail with dates. */
  stops?: Readonly<Partial<Record<NoInfer<S>, string>>>
}

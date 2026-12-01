import type { EntityRef } from '@/platform/lib/entity'

/** The name of a record. A real anchor to its one home where links are on and the viewer may open it, plain ink text otherwise (a client's page,
 *  a share link, a view-only login). The pointer resting on it, or the focus with Space, opens its peek. A long press opens the same body as a sheet. */
export interface EntityLinkProps {
  of: EntityRef
  /** text: the name. mark: led by its face or its tile at 20. chip: a chip inside a message or a row of tags. */
  form?: 'text' | 'mark' | 'chip'
  /** It was deleted: struck through, and it goes nowhere. */
  gone?: boolean
  /** false: no peek, where it already stands inside one or inside a menu. */
  peek?: boolean
  /** The first cell of a row: the link is stretched over the whole row, and other controls stand above it as siblings. */
  stretch?: boolean
}

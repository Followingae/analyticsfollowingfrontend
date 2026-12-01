export type { Fact, PageAction, RecordProps, TabDef } from '@/platform/templates/types'

/** The page while its record has not answered and no row opened it: mark, name and facts at their final size, the tabs at once, the tab's own shape. */
export interface RecordSkeletonProps {
  tabs?: number
  /** A rail of facts and people stands beside the tab. */
  rail?: boolean
  /** The screen draws a header of its own. */
  hero?: boolean
}

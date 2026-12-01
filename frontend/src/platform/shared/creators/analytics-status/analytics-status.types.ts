import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'

/** Where a measurement stands while it runs. state: a value of the analytics map. step: the word of the stage it is in. progress: a share of 100. */
export interface AnalyticsProgress {
  state: string | null
  step: 'queued' | 'fetching' | 'reading' | 'insights' | 'finishing' | null
  progress: number | null
}
/** How far the measuring of a creator is. While it runs: a chip with a small ring and the stage's word. Complete: nothing on a card, and on the
 *  creator's page when it was measured. Failed: "Not measured". The words and tones of the states are the analytics map's. Measuring again is
 *  offered only where the server grants it, and a measure that spends says what it spends in its confirm. On a client's page it draws nothing. */
export interface AnalyticsStatusProps extends AnalyticsProgress {
  /** chip: on cards and in queues. text: one line on the creator's page. cell: in a table. */
  form?: 'chip' | 'text' | 'cell'
  /** When the figures were last measured. */
  measuredAt?: string | null
  /** The creator it stands on: its grants and its blocks. */
  row?: Allowed | null
  /** Given: measuring again can be asked for here. */
  onMeasure?: () => void
  press?: Press | null
}

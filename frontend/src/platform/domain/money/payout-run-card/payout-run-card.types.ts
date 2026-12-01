import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'

/** One run of payments to creators. Account numbers live in its file and nowhere on a screen. */
export interface PayoutRun extends RowBase {
  name: string
  day: string | null
  /** A value of the payout_run map. */
  state: string | null
  totalCents?: number | null
  included: number | null
  blockedCount: number | null
  fileAt: string | null
  executedAt: string | null
  createdBy: EntityRef | null
  /** The lines that cannot be paid, each with the server's reason. */
  blockedLines: readonly { id: string; creator: EntityRef; why: string }[]
}
/** A payout run: its name and day, the state, the total, how many lines are in it and how many are blocked, and its three steps as a rail with
 *  the present step's button under it: check, make the bank file, mark executed. The file is handed to the browser and its contents are never
 *  drawn. Marking executed is leadership's, through its confirm. */
export interface PayoutRunCardProps {
  run: PayoutRun
  /** row: in the list of runs. compact: inside an approval. */
  form?: 'card' | 'row' | 'compact'
  href: string | null
  onOpen?: () => void
  /** Left out: read only. */
  onVerb?: (verb: 'checkRun' | 'makeFile' | 'markExecuted' | 'cancelRun' | 'removeFromRun') => void
  press?: Press | null
}
export interface PayoutRunCardSkeletonProps { form?: PayoutRunCardProps['form'] }

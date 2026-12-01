import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'
import type { Change } from '@/platform/data/confirm-spec'
import type { Read } from '@/platform/data/query'
import type { Approval, ApprovalCardProps } from '@/platform/domain/approvals/approval-card'

export interface ApprovalDetailData extends Approval {
  /** What changes if it is approved. A change of a side the viewer does not see is not listed. */
  changes: readonly Change[]
}
/** Everything behind one decision, in a pane that scrolls by itself: the subject's header, what changes, the whole evidence, the history, and
 *  the conversation it came from. Only what has data is drawn. Its foot repeats the three answers. A detail that failed says so with Try again,
 *  and the queue beside it still works. */
export interface ApprovalDetailProps {
  read: Read<ApprovalDetailData | null>
  /** pane: beside the queue. sheet: from the side on a tablet. screen: the whole of a phone. */
  form?: 'pane' | 'sheet' | 'screen'
  /** The subject's record header, compact. */
  header?: ReactNode
  /** The whole evidence of the kind. */
  evidence?: ReactNode
  /** The price history, or the decisions on this subject. */
  history?: ReactNode
  /** The last messages of the thread it came from, with a way to the rest. */
  thread?: ReactNode
  onVerb: ApprovalCardProps['onVerb']
  press?: Press | null
  /** Escape: the focus goes back to the queue. */
  onClose?: () => void
}
export interface ApprovalDetailSkeletonProps { form?: ApprovalDetailProps['form'] }

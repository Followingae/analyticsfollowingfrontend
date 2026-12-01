import type { ReactNode } from 'react'
import type { KeyValueItem } from '@/platform/core/data/key-value'
import type { Press } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { BriefStop } from '@/platform/shared/briefs/brief-status-timeline'
import type { Attachment } from '@/platform/shared/writing/attachment-tile'

/** One section of a brief with what was answered in it. An amount in it is the client's own budget. */
export interface BriefSection { id: string; title: string; items: readonly KeyValueItem[] }
/** A brief as a document: what a client told us, and what is still missing. */
export interface BriefDocument {
  name: string | null
  brand: EntityRef
  /** A value of the brief map. */
  state: string | null
  stops: Readonly<Partial<Record<BriefStop, string>>>
  /** Questions without an answer: each a chip that jumps to its question. They never block sending. */
  missing: readonly { id: string; label: string }[]
  /** One paragraph written for the client from their own answers, where they asked for one. stale: the answers changed after it. null: none. */
  summary: { text: string; stale: boolean } | null
  sections: readonly BriefSection[]
  files: readonly Attachment[]
  /** Who to talk to on the client's side. */
  contact: { name: string; line: string | null } | null
  proposal: EntityRef | null
}
/** The whole of a brief on one page: its name, what is still to tell us, the summary where there is one, then every section with its answers.
 *  before: the last step of writing it, each section with a way back to its question, and the bar that sends it. sent: read only, with where
 *  it stands above the sections. team: the same sections inside the team's own entry. Sending asks nothing further: it is a client's own
 *  document going to their own agency. A send that failed says so in place, and the answers are safe. */
export interface BriefReviewProps {
  read: Read<BriefDocument>
  form: 'before' | 'sent' | 'team'
  /** before: back to a section's first question, or to one question that is missing. */
  onEdit?: (id: string) => void
  /** Given with a summary: it is written again from the answers as they are now. */
  onRewrite?: () => void
  /** The pressed label while the summary is written. */
  rewriting?: string | false
  /** before: sends it. */
  onSend?: () => void
  onBack?: () => void
  /** What useAct().on says of the send. */
  press?: Press | null
  /** team: the foot of the document, for what the team does with a brief. */
  foot?: ReactNode
}
export interface BriefReviewSkeletonProps { form?: BriefReviewProps['form']; sections?: number }

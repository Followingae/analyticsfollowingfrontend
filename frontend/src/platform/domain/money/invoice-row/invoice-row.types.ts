import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { VerbId } from '@/platform/state/verb'

/** One invoice to a client. A viewer without that side is not sent the list at all. */
export interface Invoice extends RowBase {
  number: string
  client: EntityRef
  /** The campaign or the agreement it bills. */
  about: EntityRef | null
  issuedAt: string | null
  due: string | null
  /** It is past due. Lateness is never a state of its own. */
  late: boolean
  /** A value of the invoice map. */
  state: string | null
  amountCents?: number | null
  paidCents?: number | null
  /** It stands in the books outside. null: not known. */
  synced: boolean | null
  /** evidence: what it is made of. */
  lines?: readonly { label: string; cents: number | null }[]
}
/** One invoice a row: its number, the client, what it bills, when it was issued and when it is due, the amount, how much of it is paid as a
 *  small track with what is left, the state, and whether it stands in the books. Recording a payment and sending it are the server's verbs,
 *  each with its own confirm. */
export interface InvoiceRowProps {
  row: Invoice
  /** card: on a phone. evidence: inside an approval, with its lines. */
  form?: 'row' | 'card' | 'evidence'
  href: string | null
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  /** Left out: read only, as inside an approval. */
  onVerb?: (verb: VerbId) => void
  press?: Press | null
  menu?: ReactNode
}
export interface InvoiceRowSkeletonProps { form?: InvoiceRowProps['form']; count?: number }

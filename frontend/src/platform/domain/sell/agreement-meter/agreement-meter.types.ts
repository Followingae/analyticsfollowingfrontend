import type { EntityRef } from '@/platform/lib/entity'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** One month of an agreement's term. */
export interface AgreementMonth {
  /** The first day of the month. */
  month: string
  allowance: number
  used: number
  when: 'past' | 'current' | 'to_come'
  /** The proposals that used it. */
  children: readonly EntityRef[]
}
/** An allowance as a figure and as columns. full: what is left this month, and a column per month of the term. compact: the figure and the
 *  present month. bands: also a row per band where the deal is sold by band. trial: the days a merchant's trial has left. allowance: what a
 *  package has left. Used up it says so in the warn tone. Past the allowance the server refuses, and the meter says that it did. */
export type AgreementMeterProps =
  | {
    form?: 'full' | 'compact' | 'bands'
    months: readonly AgreementMonth[]
    bands?: readonly { band: SizeBandKey; used: number; allowance: number }[]
    /** The term is over. */
    endedAt?: string | null
    /** The server refused one more: its sentence. */
    refused?: string | null
    /** Given: a column opens that month's proposals. */
    onOpen?: (month: AgreementMonth) => void
  }
  | {
    form: 'trial'
    /** Days left. null: not known, nothing is drawn. */
    left: number | null
    of: number
    endsAt: string | null
  }
  | {
    form: 'allowance'
    /** What is counted: "creators". */
    noun: { one: string; many: string }
    used: number
    /** null: not known, nothing is drawn. */
    of: number | null
  }
export interface AgreementMeterSkeletonProps { form?: 'full' | 'compact' | 'bands' | 'trial' | 'allowance' }

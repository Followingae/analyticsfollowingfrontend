import type { EntityRef } from '@/platform/lib/entity'

/** The four stops a sent brief passes, as the brief map names them. */
export type BriefStop = 'brief_sent' | 'received' | 'sourcing' | 'proposal_sent'
/** Where a brief stands, as a rail of four stops: the ones behind it with their dates, the present one marked, the ones to come as rings.
 *  A withdrawn brief stops at the last stop it reached and says so. The last stop is a link to the proposal once there is one. Its words for
 *  a client are the map's. A draft has no rail: nothing is drawn. */
export interface BriefStatusTimelineProps {
  /** A value of the brief map. */
  state: string | null
  /** When each stop was reached. */
  stops: Readonly<Partial<Record<BriefStop, string>>>
  /** The proposal the brief led to. */
  proposal?: EntityRef | null
  /** When it was withdrawn. */
  withdrawnAt?: string | null
  /** across: on a desk. down: on a phone. */
  form?: 'across' | 'down'
}

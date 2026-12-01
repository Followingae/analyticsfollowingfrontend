import type { IconKey } from '@/platform/icons/map'
import type { EntityRef } from '@/platform/lib/entity'

/** Something that happened, as a line of a stream. Its sentence is in parts: the server's own words, and the people and records it names. It records
 *  what a person or an agent did and never sums anything up. */
export interface ThreadEvent {
  id: string
  at: string
  icon: IconKey
  /** The sentence in reading order. */
  parts: readonly (string | EntityRef)[]
  /** agent: CampaignManager did it. warn: a creator asked to be left alone, an email did not arrive. */
  kind: 'plain' | 'agent' | 'bad'
}
/** The note a record had before it had a thread: read only, with the name its field had and when it was written where that is known. changedOn: the
 *  old screen changed it since, on that day. */
export interface EarlierNote { label: string; body: string; at: string | null; by: EntityRef | null; changedOn: string | null }
/** One or several things that happened, on one line each, on the text's own column. Several within ten minutes fold into "4 updates", which opens
 *  in place. What it names opens its peek. It tells nobody and never counts as unread. */
export interface SystemEventProps { events: readonly ThreadEvent[]; /** It stands open from the start. */ open?: boolean }
/** A record's earlier note, pinned over the first comment. */
export interface EarlierNotesProps { notes: readonly EarlierNote[] }

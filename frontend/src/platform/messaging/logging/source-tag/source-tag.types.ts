/** Where something was said. The first six a person may choose. The rest are set by what the entry was raised from. */
export const SAID_ON = ['client_group', 'team_group', 'call', 'meeting', 'email', 'in_person', 'comment', 'creator_whatsapp', 'brand_account', 'system'] as const
export type SaidChannel = (typeof SAID_ON)[number]
/** The six that are offered, in their order. */
export const OFFERED = ['client_group', 'team_group', 'call', 'meeting', 'email', 'in_person'] as const satisfies readonly SaidChannel[]
/** Where and when it was said. group: the client's WhatsApp group by name. what: for a comment, the record it was said on. */
export interface SaidOn { channel: SaidChannel; group: string | null; at: string | null; what: string | null }
/** Where an entry was said and when: the channel's mark and one line, "Said on the Brand Co group, Sun 14:05". compact: the mark and the time
 *  alone, in a row. field: six tiles to choose from, when it was said, typed as people say it and never a time to come, and the group where the
 *  client has several. Nothing is guessed: a pasted message may bring its time, its channel is the person's. Not said: not drawn. */
export type SourceTagProps =
  | { form?: 'line' | 'compact'; said: SaidOn | null; /** "Said Sun 14:05, logged 14:12": when it was logged, where that is told beside it. */ loggedAt?: string | null }
  | { form: 'field'; /** Its accessible name: "Said on". On a decision "Where was it agreed?". */ label: string; said: SaidOn | null; onChange: (said: SaidOn | null) => void; /** The client's groups by name. One: it is taken without asking. */ groups?: readonly string[]; error?: string | null }

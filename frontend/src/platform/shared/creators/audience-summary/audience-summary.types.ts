/** One bar of a block: a country, a language, an age group or a gender, and its share of 100. */
export interface AudienceShare { key: string; label: string; share: number }
/** One measured thing about an audience, with where it comes from. countries: where their audience is. languages: the language of their content.
 *  followers: who follows them, which exists only from the platform's own insights of a creator who connected the account. */
export interface AudienceBlock {
  kind: 'countries' | 'languages' | 'followers'
  /** Largest first. Five at most are drawn. */
  shares: readonly AudienceShare[]
  /** insights: the platform's own numbers. captions: read from what they post. */
  source: 'insights' | 'captions'
  measuredAt: string | null
  /** Older than the server allows: the source line says so in the warn tone. */
  stale?: boolean
}
/** Up to three small blocks side by side, each a heading over columns and its source. Only measured values: a block that was not measured is not in
 *  the list and is not drawn, and with no blocks nothing is drawn at all. The same numbers stand in a hidden table. */
export interface AudienceSummaryProps {
  blocks: readonly AudienceBlock[]
  /** full: the blocks. inline: one line of the three largest countries with their shares, for peeks and evidence. */
  form?: 'full' | 'inline'
}
export interface AudienceSummarySkeletonProps { form?: AudienceSummaryProps['form']; blocks?: 1 | 2 | 3 }

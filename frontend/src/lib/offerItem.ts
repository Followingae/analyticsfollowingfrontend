/**
 * Does an offer item say what the creator actually receives?
 *
 * "Barter collab" or "Free gift" names the deal, not the thing. A creator cannot decide on it
 * and a reviewer cannot approve it. The server holds the same rule
 * (merchant_programmes.is_vague_item); keep the two word lists the same.
 */
const EMPTY_WORDS = new Set([
  'a', 'an', 'the', 'our', 'your', 'some', 'of', 'for', 'and', 'with', 'from', 'to',
  'barter', 'collab', 'collabs', 'collaboration', 'campaign', 'deal', 'offer', 'exchange', 'trade',
  'free', 'gift', 'gifts', 'gifting', 'gifted', 'product', 'products', 'item', 'items', 'thing', 'things',
  'influencer', 'influencers', 'creator', 'creators', 'story', 'stories', 'reel', 'reels', 'post', 'posts',
  'test', 'tbc', 'tbd', 'na', 'none',
])

export function isVagueItem(name: string | null | undefined): boolean {
  const words = (name || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
  return words.every((w) => EMPTY_WORDS.has(w) || /^\d+$/.test(w))
}

/** The item is vague and nothing underneath explains it. */
export function isUnclearItem(item: { name?: string | null; description?: string | null }): boolean {
  return isVagueItem(item.name) && isVagueItem(item.description)
}

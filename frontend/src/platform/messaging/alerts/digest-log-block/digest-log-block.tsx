import { DIGEST_LISTS, DIGEST_NOTHING, type DigestHtml, type DigestLine, type DigestList } from './digest-log-block.types'

const safe = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const row = (l: DigestLine): string => `<tr><td dir="auto">${l.late ? 'Late: ' : ''}${safe(l.title)}</td><td dir="auto">${safe(l.client)}</td><td>${safe(l.due ?? '')}</td></tr>`
const list = (words: string, { lines, more }: DigestList): string => (lines.length === 0 ? '' : `<p>${safe(words)}</p><table role="presentation">${lines.map(row).join('')}</table>${more > 0 ? `<p>and ${more} more</p>` : ''}`)
/* Not built yet: the lists and their lines in plain HTML, without the look of the team's email. Its wave replaces this file. */
export const digestLogHtml: DigestHtml = (digest) => {
  const lists = DIGEST_LISTS.map(([key, words]) => list(words, digest[key])).join('')
  const team = digest.team === null ? '' : `<p>Overdue across the team: ${digest.team.overdue}, oldest ${digest.team.oldest_days} days</p>`
  return `<h1>Your Log today</h1>${lists === '' ? `<p>${DIGEST_NOTHING}</p>` : lists}${team}`
}

/** One line of the block: an entry, as the server writes it. Titles carry no amount and no client's words. */
export interface DigestLine { number: number; title: string; client: string; due: string | null; late: boolean; href: `/work/${string}` }
/** One short list of the block. more: how many are not listed. */
export interface DigestList { lines: readonly DigestLine[]; more: number }
/** The Log in the daily email of the team. A list without a line is not drawn. Nothing at all: one line says so. team: leadership's last line. */
export interface DigestLog { overdue: DigestList; due_today: DigestList; new_to_me: DigestList; moved: DigestList; team: { overdue: number; oldest_days: number } | null; held: readonly DigestLine[] }
/** The lists in their order, with the words over each. The server draws the block; the Kit holds it beside the drawing. */
export const DIGEST_LISTS = [['overdue', 'Overdue'], ['due_today', 'Due today'], ['new_to_me', 'New to you since yesterday'], ['moved', 'You logged it and it moved']] as const satisfies readonly (readonly [keyof DigestLog, string])[]
/** What stands when there is nothing. */
export const DIGEST_NOTHING = 'Nothing on your Log today'
/** The block as the server's email holds it: HTML for a frame of its own. */
export type DigestHtml = (digest: DigestLog) => string

/** The greeting of Today: the words of the hour and the person's first name as the page's one h1, the day and the UAE time under it, and the
 *  role as a quiet chip. The one primary action of the page is the Home template's. Away, it says so and who covers. It holds no amount. */
export interface TodayGreetingProps {
  /** The first name. */
  name: string
  /** A role, never a title of ours: "Talent". */
  roleName: string
  /** Now, as the page knows it: the greeting follows the hour and the line under it says the day and the time. */
  now: string
  /** The person is marked away: who covers, by role. null: they are here. */
  away?: { cover: string | null } | null
}
/** One count of what happened while the person was away, as a link to its list. */
export interface CatchUpCount { id: string; count: number; noun: { one: string; many: string }; href: string }
/** The catch-up line under the greeting: "Since Friday: 3 decisions, 2 entries assigned to you, 1 date slipped", each count a link to its list.
 *  Drawn on the first visit of a day and not again within the hour. Nothing on it changes a record. Nothing to catch up on: not drawn. */
export interface TodayCatchUpProps {
  /** Since when: the last visit. */
  since: string | null
  counts: readonly CatchUpCount[]
}

import type { IconKey } from '@/platform/icons/map'

/** The five kinds of a log entry, in their order. */
export const KINDS = ['request', 'ask', 'task', 'note', 'decision'] as const
export type LogKind = (typeof KINDS)[number]
/** One kind: its word, its glyph, what it needs, the line of its tooltip and what stands in the field while nothing is typed. */
export interface KindWords { label: string; icon: IconKey; /** It has an owner, a due time and a status. */ owned: boolean; line: string; placeholder: string }
export const KIND_WORDS: Readonly<Record<LogKind, KindWords>> = {
  request: { label: 'Request', icon: 'messageSquareQuote', owned: true, line: 'A client asked for it. It has an owner and a due time.', placeholder: 'What did the client ask for?' },
  ask: { label: 'Ask', icon: 'messageCircleQuestion', owned: true, line: 'You need something from a colleague: what you need, and your take.', placeholder: 'What do you need from them?' },
  task: { label: 'Task', icon: 'squareCheck', owned: true, line: 'Something to do. It has an owner and a due time.', placeholder: 'What needs doing?' },
  note: { label: 'Note', icon: 'stickyNote', owned: false, line: 'Something that was said. It needs the client only.', placeholder: 'What was said?' },
  decision: { label: 'Decision', icon: 'handshake', owned: false, line: 'Something that was agreed, and where.', placeholder: 'What was agreed?' },
}
/** "Request 1042": what an entry is called wherever its title does not stand. */
export const entryName = (e: { kind: LogKind; number: number }): string => `${KIND_WORDS[e.kind].label} ${e.number}`
interface Common {
  /** Its accessible name: "Kind". */
  label: string
}
/** The kind of an entry. segmented: five segments with their glyph and word, at the head of the quick log. menu: "Change kind" on an entry, where
 *  the new kind may need fields the old one had not. filter: several of them, over a list. Each segment's tooltip is its line and its number key.
 *  The keys 1 to 5 are the caller's: it knows whether the field beside it is empty. */
export type KindPickerProps = Common & (
  | { form?: 'segmented' | 'menu'; value: LogKind; onChange: (kind: LogKind) => void; /** Why it cannot be changed now. */ blocked?: string | null; working?: string | false }
  | { form: 'filter'; value: readonly LogKind[]; onChange: (kinds: readonly LogKind[]) => void })

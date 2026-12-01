/** What the helper can do: fill answers from a sentence, fill them from a document, put notes in order, write the summary of the review. */
export type AssistKind = 'describe' | 'read' | 'tidy' | 'compose'
/** Where a run of it stands. filled: the answers it filled, by their path. said: the text it proposes, or its sentence. Nothing changes by itself. */
export interface AssistState { kind: AssistKind; state: 'running' | 'done' | 'failed'; at: string; field: string | null; filled: readonly string[]; said: string | null }
/** One run: the sentence, the document, or the field whose notes are put in order. id: the brief. */
export type AssistAsk =
  | { id: string; kind: 'describe'; text: string }
  | { id: string; kind: 'read'; file: string }
  | { id: string; kind: 'tidy'; field: string; text: string }
  | { id: string; kind: 'compose' }
/** Is there a helper for this brief now? off: nothing of it is drawn, and writing and sending work whole without it. spent: it was used up for today,
 *  and one quiet line says so where it stood. */
export type AssistOn = 'on' | 'off' | { spent: string }
interface Shared {
  on: AssistOn
  /** The brief it works on. */
  brief: string
  /** The last run. Only one of this kind, and of this field, is drawn here. */
  state: AssistState | null
  onAsk: (ask: AssistAsk) => void
}
/** After answers were filled: what is still open is asked, or the whole form is opened. */
interface Filled { /** Questions that are still open. */ left: number; onQuestions: () => void; onForm: () => void }
/** One way into the helper, where a hand would otherwise type. It fills only what a person can see and change, and it sends nothing. While it works
 *  a thin bar runs under the field with one line. What went wrong is one line, and nothing waits for it. tidy: the proposal stands beside what was
 *  typed, and the person takes it or keeps theirs. */
export type BriefAssistProps =
  | (Shared & Filled & { kind: 'describe' })
  | (Shared & Filled & { kind: 'read'; /** The document that was attached. null: none yet. */ file: string | null })
  | (Shared & { kind: 'tidy'; /** The path of the field it stands under, and what is typed in it. */ field: string; text: string; onUse: (text: string) => void; onKeep: () => void })
  | (Shared & { kind: 'compose' })
/** The mark of an answer the helper filled: a small dot beside its label and one line that asks for a check. It goes once the person changes the answer
 *  or says it is right. Until then the answer counts as open. */
export interface ProposedMarkProps { from: 'document' | 'sentence'; onConfirm: () => void }

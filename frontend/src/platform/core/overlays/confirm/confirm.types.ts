import type { ActHost } from '@/platform/data/act'
import type { ConfirmSpec } from '@/platform/data/confirm-spec'
import type { VerbId } from '@/platform/state/verb'

/** null: not agreed to. note: the reason, where one was asked for. */
export type Said = Awaited<ReturnType<ActHost['confirm']>>
/** One question that waits for its answer. opener: what had the focus when it was asked, and has it again afterwards. */
export interface Asked { id: number; spec: ConfirmSpec; verb: VerbId; mode: 'do' | 'submit'; opener: HTMLElement | null }
/** The one queue of a root. It is made beside the receipts, above the host that draws it, so the press and the box share it without a context. */
export interface Confirms {
  /** Given to ActHostContext as it is. Answers null while no host listens. */
  ask: ActHost['confirm']
  subscribe: (f: () => void) => () => void
  /** The first in the queue, the same object until it is answered. Never two at once. */
  shown: () => Asked | null
  answer: (id: number, said: Said) => void
}
/** Stands once in a root, inside MoneyAsked. */
export interface ConfirmHostProps { confirms: Confirms }

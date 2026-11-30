import type { ReactNode } from 'react'
import type { Offer } from '@/platform/access/viewer'
import type { PeekData } from '@/platform/data/ports'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { Modules } from '@/platform/shell/modules'
import type { VerbId } from '@/platform/state/verb'

/** What a name or a row tells the one peek of its root. The host knows the waits: 150 ms until the read starts, 350 until it opens. */
export interface PeekHandle {
  /** The pointer or the focus has come to a name. at: what the card stands beside. */
  near: (of: EntityRef, at: HTMLElement) => void
  /** The pointer or the focus has left it. The card stays while the pointer is inside it. */
  away: () => void
  /** At once: Space on a focused row or link opens the card, a long press the sheet. */
  open: (of: EntityRef, at: HTMLElement, form: 'card' | 'sheet') => void
  close: () => void
}
/** Stands once in a root, around what it draws. Nothing opens while ports.links is false. Where useSees() answers nothing it asks for its peeks without amounts. */
export interface PeekHostProps { /** What a kind adds under its four facts. */ modules: Modules['peeks']; children: ReactNode }
/** The layout alone: mark, name, state, four facts, two to four actions. Data null: no access, and nothing is drawn. */
export interface PeekProps {
  of: EntityRef
  read: Read<PeekData | null>
  /** docked: the preview column of the command bar. */
  form?: 'card' | 'sheet' | 'docked'
  body?: ReactNode
  actions?: readonly Offer[]
  onAct?: (verb: VerbId) => void
}
export interface PeekSkeletonProps { form?: PeekProps['form'] }

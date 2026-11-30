import type { Receipt, Receipts } from '@/platform/data/receipts'

/** Stands once in a root: at most three receipts, bottom left, at the top on a phone. How long they stay is asked of ports.prefs. */
export interface ToastRegionProps { receipts: Receipts }
export interface ToastProps {
  receipt: Receipt
  /** May its act still be pressed? Without it no button is drawn. */
  open: boolean
  /** How long it is shown, in milliseconds. 0: until it is answered. */
  ms: number
  onAct: () => void
  /** Its time is over, or the person has closed it. The change can still be undone with Ctrl+Z. */
  onHide: () => void
}

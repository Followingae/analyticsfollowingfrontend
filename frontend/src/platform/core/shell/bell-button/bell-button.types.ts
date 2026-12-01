/** The bell and its count of unread alerts. It opens the alerts, which are another module's. A count that could not be read is a quiet dot,
 *  never a false zero. No sound and nothing that rings. */
export interface BellButtonProps {
  /** Unread. null: not known. Over 99 it reads "99+". */
  count: number | null
  /** The count could not be read. */
  failed?: boolean
  /** The alerts are open. */
  open: boolean
  onOpen: () => void
}

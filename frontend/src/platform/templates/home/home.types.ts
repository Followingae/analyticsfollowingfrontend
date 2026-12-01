export type { AgendaItem, Clear, HomeProps, PageAction, Tile } from '@/platform/templates/types'

/** The page while nothing of it has answered: the greeting at once, three cards, four figures, six rows. */
export interface HomeSkeletonProps {
  /** A live bar or a catch-up will stand over the cards. */
  bar?: boolean
}

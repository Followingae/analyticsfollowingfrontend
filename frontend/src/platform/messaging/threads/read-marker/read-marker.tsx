import type { UseReadMarker } from './read-marker.types'

const still = (): void => undefined
/* Not built yet: it marks nothing. Its wave replaces this file. */
export const useReadMarker: UseReadMarker = ({ from }) => ({ look: still, all: still, unread: still, opened: from })

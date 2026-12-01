import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import type { RoomProps } from './room.types'
import { Room } from './room'
import { RoomSkeleton } from './room.skeleton'

const room = (title: string, more: Partial<RoomProps> = {}) => (
    <Room title={title} close={{ label: 'Back to Summer Launch', href: '/campaigns/c1', dirty: false }} bar={{ left: <p dir="auto">{title}</p>, centre: <p>2 of 6</p>, right: <p>Approve</p> }}
      stage={<p>Stage</p>} side={<p>Notes</p>} sideLabel="Notes" foot={<p>Foot</p>} {...more} />
  )

export default defineStories({
  id: 'templates/room', layer: 'templates', covers: [],
  surfaces: ['review', 'brief'],
  waived: {
    error: 'The stage is drawn by the screen from a read of its own, and fails in its own place. The template holds no read.',
    offline: 'What is on the stage stays. The screen\'s own bar says that an answer did not go.',
    'no-access': 'A room is opened from a thing a person may see. One that is not theirs is not listed, and its address answers "This is not here any more".',
    'ten-thousand': 'A room shows one thing at a time. The queue behind it is told in the story of the list it was opened from.',
  },
  stories: {
    default: { width: 'fill', render: () => room('Reel by Sara Haddad') },
    loading: { width: 'fill', render: () => <RoomSkeleton side /> },
    empty: { width: 'fill', render: () => room('Reel by Sara Haddad', { side: undefined, sideLabel: undefined, foot: undefined, bar: {} }) },
    'one-item': { width: 'fill', render: () => room('Reel by Sara Haddad', { bar: { centre: <p>1 of 1</p> } }) },
    dirty: { width: 'fill', render: () => room('New brief', { close: { label: 'Close', href: '/briefs', dirty: true } }) },
    'long-name': { width: 'fill', render: () => room(LONG_NAME, { sideLabel: LONG_NAME }) },
    arabic: { width: 'fill', render: () => room(ARABIC_NAME) },
    phone: { width: 'fill', render: () => room('Reel by Sara Haddad', { phone: <p>The layout of a phone</p> }) },
  },
})

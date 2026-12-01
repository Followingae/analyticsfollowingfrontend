import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, many } from '@/platform/kit/fixtures/core'
import { media, pin } from '@/platform/kit/fixtures/domain'
import { ReviewPlayer, ReviewPlayerSkeleton } from './review-player'

export default defineStories({
  id: 'shared/review/review-player', layer: 'shared', covers: ['07:review-player'],
  waived: {
    arabic: 'The player draws media, times and its own controls. A creator\'s words stand beside it, in CaptionBlock.',
  },
  stories: {
    default: { width: 'panel', render: () => <ReviewPlayer label="Reel 1 of 2 by Sara Haddad, version 2" media={[media(0)]} pins={[pin(0), pin(1)]} onPin={() => undefined} first /> },
    image: { width: 'panel', render: () => <ReviewPlayer label="Post 1 of 1 by Omar Khalil" media={[media(1, { kind: 'image', seconds: null, aspect: '4/5' })]} onPoint={() => undefined} /> },
    story: { width: 'panel', render: () => <ReviewPlayer label="Stories by Lina Aziz, 5 frames" media={many(5, (i) => media(i, { kind: 'image', seconds: null, note: i === 2 ? 'Link: summer.example.com' : null }))} form="story" /> },
    loading: { width: 'panel', render: () => <ReviewPlayerSkeleton aspect="9/16" /> },
    'long-name': { width: 'panel', render: () => <ReviewPlayer label={LONG_NAME} media={many(12, (i) => media(i, { kind: 'image', seconds: null, aspect: 'square' }))} form="carousel" /> },
    'no-data': { width: 'panel', render: () => <ReviewPlayer label="Reel 1 of 2 by Sara Haddad" media={[media(0, { src: null, poster: null, seconds: null })]} /> },
    phone: { width: 'panel', render: () => <ReviewPlayer label="Reel 1 of 2 by Sara Haddad" media={[media(0)]} form="single" pins={[pin(0)]} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { post } from '@/platform/kit/fixtures/domain'
import { PostTile, PostTileSkeleton } from './post-tile'

export default defineStories({
  id: 'shared/creators/post-tile', layer: 'shared', covers: ['01:post-thumb', '03:post-tile'],
  waived: {
    arabic: 'A post tile draws a picture and figures. It holds no words a person wrote.',
  },
  stories: {
    default: { render: () => <PostTile post={post(0)} onOpen={() => undefined} /> },
    reel: { render: () => <PostTile post={post(1, { type: 'reel', paid: true })} aspect="9/16" corners="card" /> },
    loading: { render: () => <PostTileSkeleton aspect="square" /> },
    'long-name': { render: () => <PostTile post={post(2, { likes: NINE_DIGITS, comments: NINE_DIGITS, views: NINE_DIGITS })} aspect="4/5" /> },
    'no-data': { render: () => <PostTile post={post(3, { image: null, likes: null, comments: null, views: null, postedAt: null })} /> },
    phone: { render: () => <PostTile post={post(4)} size="micro" corners="control" /> },
  },
})

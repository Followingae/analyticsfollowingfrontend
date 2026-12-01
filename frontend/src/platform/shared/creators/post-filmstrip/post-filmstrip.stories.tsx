import { defineStories } from '@/platform/kit/define'
import { posts } from '@/platform/kit/fixtures/domain'
import { PostFilmstrip, PostFilmstripSkeleton } from './post-filmstrip'

export default defineStories({
  id: 'shared/creators/post-filmstrip', layer: 'shared', covers: ['03:post-filmstrip'],
  waived: {
    'long-name': 'A strip holds pictures only. Its one name is read by a screen reader and never drawn.',
    arabic: 'A strip holds pictures only, and no words a person wrote.',
  },
  stories: {
    default: { width: 'panel', render: () => <PostFilmstrip label="Latest posts of Sara Haddad" posts={posts(6)} form="three" offset={1} /> },
    hero: { width: 'fill', render: () => <PostFilmstrip label="Latest posts of Sara Haddad" posts={posts(6)} form="hero" first onOpen={() => undefined} /> },
    loading: { width: 'panel', render: () => <PostFilmstripSkeleton form="six" /> },
    'no-data': { width: 'panel', render: () => <PostFilmstrip label="Latest posts of Sara Haddad" posts={[]} form="six" /> },
    phone: { width: 'panel', render: () => <PostFilmstrip label="Latest posts of Sara Haddad" posts={posts(3)} form="micro" /> },
  },
})

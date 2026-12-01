import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { CreatorPhoto } from './creator-photo'

export default defineStories({
  id: 'core/media/creator-photo', layer: 'core', covers: ['01:creator-photo'],
  waived: {
    loading: 'The frame stands at its final size on fill, or on its placeholder, and the picture fades in.',
  },
  stories: {
    default: { width: 'panel', render: () => <CreatorPhoto name="Sara Haddad" src={PLATES[0]} chip={<span>New</span>} figures={<span>128K</span>} foot={<span>Sara Haddad</span>} /> },
    band: { width: 'fill', render: () => <CreatorPhoto name="Sara Haddad" form="band" band={[PLATES[0], PLATES[1], PLATES[3]]} /> },
    'long-name': { width: 'panel', render: () => <CreatorPhoto name={LONG_NAME} src={PLATES[1]} foot={<span>{LONG_NAME}</span>} /> },
    arabic: { width: 'panel', render: () => <CreatorPhoto name={ARABIC_NAME} src={PLATES[3]} foot={<span dir="auto">{ARABIC_NAME}</span>} /> },
    'no-data': { width: 'panel', render: () => <CreatorPhoto name="Sara Haddad" src={null} foot={<span>Sara Haddad</span>} /> },
    analysing: { width: 'panel', render: () => <CreatorPhoto name="Omar Khalil" src={PLATES[0]} analysing foot={<span>Omar Khalil</span>} /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { Video } from './video'

export default defineStories({
  id: 'core/media/video', layer: 'core', covers: [],
  waived: {
    loading: 'The box stands at its final size with the poster. While the film is fetched the play control shows the spinner.',
    arabic: 'It holds no text of a person. Captions are drawn by the browser from their own file.',
  },
  stories: {
    default: { width: 'panel', render: () => <Video src={null} poster={PLATES[5]} label="Reel by Sara Haddad, version 2" aspect="9/16" /> },
    'long-name': { width: 'panel', render: () => <Video src={null} poster={PLATES[4]} label={LONG_NAME} aspect="video" controls="none" /> },
    'no-data': { width: 'panel', render: () => <Video src={null} label="Reel by Sara Haddad" aspect="square" /> },
  },
})

import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { PLATES } from '@/platform/kit/fixtures/plates'
import { Avatar } from './avatar'

export default defineStories({
  id: 'core/data/avatar', layer: 'core', covers: ['01:face', '02:avatar'],
  waived: {
    loading: 'While its picture loads the initials stand behind it. The picture fades in over them.',
  },
  stories: {
    default: { render: () => <Avatar name="Sara Haddad" /> },
    ring: { render: () => <Avatar name="Omar Khalil" size={56} ring="good" presence="here" /> },
    picture: { render: () => <Avatar name="Lina Aziz" size={96} image={PLATES[2]} /> },
    'long-name': { render: () => <Avatar name={LONG_NAME} size={40} /> },
    arabic: { render: () => <Avatar name={ARABIC_NAME} size={40} /> },
    'no-data': { render: () => <Avatar name="" size={40} /> },
  },
})

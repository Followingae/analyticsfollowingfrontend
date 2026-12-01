import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { CreatorAvatar } from './creator-avatar'

export default defineStories({
  id: 'shared/creators/creator-avatar', layer: 'shared', covers: ['03:creator-avatar'],
  surfaces: ['review'],
  waived: {
    loading: 'A face has no loading state: the initials stand until the picture is there, and the picture is hidden until it has loaded.',
  },
  stories: {
    default: { render: () => <CreatorAvatar name="Sara Haddad" handle="sara.haddad" size={40} /> },
    attention: { render: () => <CreatorAvatar name="Omar Khalil" handle="omar.khalil" size={40} stage="to_price" /> },
    selected: { render: () => <CreatorAvatar name="Lina Aziz" handle="lina.aziz" size={32} selected dot="unread" beside /> },
    'long-name': { render: () => <CreatorAvatar name={LONG_NAME} handle="sara.haddad" size={56} /> },
    arabic: { render: () => <CreatorAvatar name={ARABIC_NAME} handle="sara.haddad" size={40} /> },
    'no-data': { render: () => <CreatorAvatar name={null} handle={null} size={40} /> },
    phone: { render: () => <CreatorAvatar name="Noura Saeed" handle="noura.saeed" size={72} onPhoto /> },
  },
})

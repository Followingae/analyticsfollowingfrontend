import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Identity } from './identity'

export default defineStories({
  id: 'shared/creators/identity', layer: 'shared', covers: [],
  waived: {
    loading: 'It is drawn from what a row or a record already holds. While that is read, the part around it draws its skeleton.',
  },
  stories: {
    default: { render: () => <Identity who={{ name: 'Sara Haddad', handle: 'sara.haddad' }} /> },
    line: { render: () => <Identity who={{ name: 'Sara Haddad', handle: 'sara.haddad', locked: true }} form="line" /> },
    title: { width: 'panel', render: () => <Identity who={{ name: 'Sara Haddad', handle: 'sara.haddad' }} size="title" accounts={[{ platform: 'tiktok', handle: 'sara.h', href: null }]} /> },
    'long-name': { width: 'panel', render: () => <Identity who={{ name: LONG_NAME, handle: 'sara.haddad.of.the.summer.launch.and.the.autumn.range' }} /> },
    arabic: { render: () => <Identity who={{ name: ARABIC_NAME, handle: 'sara.haddad' }} /> },
    'no-data': { render: () => <Identity who={{ name: null, handle: null }} /> },
    phone: { render: () => <Identity who={{ name: null, handle: 'sara.haddad' }} form="handle" size="row" /> },
  },
})

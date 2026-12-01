import { PREFS } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { AccountMenu } from './account-menu'

const LINKS = [{ id: 'guide', label: 'Guide', href: '/work/guide', icon: 'bookOpen' }, { id: 'alerts', label: 'Alerts', href: '/work/account/alerts', icon: 'bell' }] as const

export default defineStories({
  id: 'core/shell/account-menu', layer: 'core', covers: ['02:account-menu'],
  stories: {
    default: { render: () => <AccountMenu viewer={{ name: 'Lina Aziz', image: null }} roleName="Talent" prefs={PREFS} onPrefs={() => undefined} duty={{ on: true, onChange: () => undefined }} links={LINKS} onKeys={() => undefined} onSignOut={() => undefined} /> },
    loading: { render: () => <AccountMenu viewer={{ name: 'Lina Aziz', image: null }} roleName="Talent" prefs={PREFS} onPrefs={() => undefined} duty={{ on: true, onChange: () => undefined, working: 'Saving' }} links={LINKS} onSignOut={() => undefined} /> },
    away: { render: () => <AccountMenu viewer={{ name: 'Noura Saeed', image: null }} roleName="Leadership" prefs={{ ...PREFS, theme: 'dark', density: 'compact', calm: true }} onPrefs={() => undefined} away={{ until: at(6, '09:00') }} offline links={LINKS} onSignOut={() => undefined} /> },
    'long-name': { render: () => <AccountMenu viewer={{ name: LONG_NAME, image: null }} roleName={LONG_NAME} prefs={PREFS} onPrefs={() => undefined} links={LINKS} onSignOut={() => undefined} /> },
    arabic: { render: () => <AccountMenu viewer={{ name: ARABIC_NAME, image: null }} roleName="Account Manager" prefs={PREFS} onPrefs={() => undefined} links={LINKS} onSignOut={() => undefined} /> },
    'no-data': { render: () => <AccountMenu viewer={{ name: 'Lina Aziz', image: null }} roleName="Talent" prefs={PREFS} onPrefs={() => undefined} duty={null} links={[]} onSignOut={() => undefined} /> },
  },
})

import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { act, alertPrefs, broken } from '@/platform/kit/fixtures/messaging'
import type { AlertPrefs, NotificationPreferencesProps } from './notification-preferences.types'
import { NotificationPreferences, NotificationPreferencesSkeleton } from './notification-preferences'

const prefs = (id: string, o: Partial<AlertPrefs> = {}, props: Partial<NotificationPreferencesProps> = {}) => <NotificationPreferences prefs={nothing(`alert-prefs-${id}`, alertPrefs(o))} save={act('savePrefs')} removeDevice={act<{ id: string }, 'removeDevice'>('removeDevice')} device={{ id: 'device_0', push: 'on', onTurnOn: () => undefined, onTurnOff: () => undefined, onInstall: () => undefined }} duty={null} {...props} />

export default defineStories({
  id: 'messaging/alerts/notification-preferences', layer: 'messaging', covers: ['04:notification-preferences'],
  stories: {
    default: { width: 'panel', render: () => prefs('default') },
    locked: { width: 'panel', render: () => prefs('locked', { kinds: [{ key: 'live', label: 'Live work', push: true, digest: false, locked: 'You are on duty for live work, so these always reach you' }] }) },
    'push-off': { width: 'panel', render: () => prefs('off', {}, { device: { id: null, push: 'off', onTurnOn: () => undefined, onTurnOff: () => undefined, onInstall: () => undefined } }) },
    'needs-the-app': { width: 'panel', render: () => prefs('app', {}, { device: { id: null, push: 'needs-app', onTurnOn: () => undefined, onTurnOff: () => undefined, onInstall: () => undefined } }) },
    denied: { width: 'panel', render: () => prefs('denied', {}, { device: { id: null, push: 'denied', onTurnOn: () => undefined, onTurnOff: () => undefined, onInstall: () => undefined } }) },
    loading: { width: 'panel', render: () => <NotificationPreferencesSkeleton kinds={9} /> },
    failed: { width: 'panel', render: () => <NotificationPreferences prefs={broken('alert-prefs-failed')} save={act('savePrefs')} removeDevice={act<{ id: string }, 'removeDevice'>('removeDevice')} device={null} duty={null} /> },
    'long-name': { width: 'panel', render: () => prefs('long', { kinds: [{ key: 'long', label: LONG_NAME, push: true, digest: true, locked: LONG_NAME }], devices: [{ id: 'device_1', label: LONG_NAME, seen_at: at(-1, '17:00') }] }) },
    arabic: { width: 'panel', render: () => prefs('arabic', { devices: [{ id: 'device_1', label: ARABIC_NAME, seen_at: at(-1, '17:00') }] }) },
    'no-data': { width: 'panel', render: () => prefs('none', { kinds: [], devices: [], daily: false, daily_at: [] }, { device: null }) },
  },
})

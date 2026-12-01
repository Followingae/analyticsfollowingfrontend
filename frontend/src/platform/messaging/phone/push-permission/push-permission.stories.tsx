import { defineStories } from '@/platform/kit/define'
import type { PushPermissionProps } from './push-permission.types'
import { PushPermission } from './push-permission'

const card = (o: Partial<PushPermissionProps> = {}) => <PushPermission state="off" quiet={{ from: '09:00', to: '17:00' }} onTurnOn={() => undefined} {...o} />

export default defineStories({
  id: 'messaging/phone/push-permission', layer: 'messaging', covers: ['04:push-permission'],
  waived: {
    loading: 'What the device allows is known before it is drawn.',
    'long-name': 'Its words are ours.',
    arabic: 'Its words are ours.',
  },
  stories: {
    default: { width: 'panel', render: () => card({ onClose: () => undefined }) },
    granted: { width: 'panel', render: () => card({ state: 'on' }) },
    denied: { width: 'panel', render: () => card({ state: 'denied' }) },
    'needs-the-app': { width: 'panel', render: () => card({ state: 'needs-app', onInstall: () => undefined }) },
    line: { width: 'panel', render: () => card({ form: 'line', state: 'on', onTurnOff: () => undefined }) },
    away: { width: 'panel', render: () => card({ form: 'line', state: 'away' }) },
    'no-data': { width: 'panel', render: () => card({ state: 'unsupported' }) },
  },
})

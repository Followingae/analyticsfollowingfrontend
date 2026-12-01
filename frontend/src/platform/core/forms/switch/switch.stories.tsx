import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Switch } from './switch'

export default defineStories({
  id: 'core/forms/switch', layer: 'core', covers: ['02:switch'],
  waived: {
    'no-data': 'A switch is on or off. Off is the story "read-only".',
  },
  stories: {
    default: { width: 'panel', render: () => <Switch label="On duty" description="New conversations come to you first." value onChange={() => undefined} /> },
    loading: { width: 'panel', render: () => <Switch label="On duty" value onChange={() => undefined} working="Saving" /> },
    'read-only': { width: 'panel', render: () => <Switch label="Email the client" value={false} readOnly size="sm" /> },
    blocked: { width: 'panel', render: () => <Switch label="Email the client" value={false} blocked="This client is never emailed by itself" /> },
    'long-name': { width: 'panel', render: () => <Switch label={LONG_NAME} description={LONG_NAME} value={false} onChange={() => undefined} /> },
    arabic: { width: 'panel', render: () => <Switch label={ARABIC_NAME} value onChange={() => undefined} /> },
  },
})

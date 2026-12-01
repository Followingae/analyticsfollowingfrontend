import { defineStories } from '@/platform/kit/define'
import type { InstallPromptProps } from './install-prompt.types'
import { InstallPrompt } from './install-prompt'

const prompt = (o: Partial<InstallPromptProps> = {}) => <InstallPrompt state="browser" onInstall={async () => true} onNotNow={() => undefined} {...o} />

export default defineStories({
  id: 'messaging/phone/install-prompt', layer: 'messaging', covers: ['04:install-prompt'],
  waived: {
    loading: 'What the device can is known before it is drawn.',
    'long-name': 'Its words are ours.',
    arabic: 'Its words are ours.',
  },
  stories: {
    default: { width: 'panel', render: () => prompt() },
    iphone: { width: 'panel', render: () => prompt({ state: 'steps', onSteps: () => undefined, onDone: () => undefined }) },
    steps: { width: 'panel', render: () => prompt({ state: 'steps', steps: true, onSteps: () => undefined, onDone: () => undefined }) },
    'no-data': { width: 'panel', render: () => prompt({ state: 'installed' }) },
  },
})

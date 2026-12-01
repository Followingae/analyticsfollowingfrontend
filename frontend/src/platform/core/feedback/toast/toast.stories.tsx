import type { Receipt } from '@/platform/data/receipts'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Toast } from './toast'

const receipt = (line: string, more: Partial<Receipt> = {}): Receipt => ({ id: 1, line, tone: 'good', ms: 6000, act: { label: 'Undo', run: () => Promise.resolve() }, state: 'shown', until: 300_000, error: null, ...more })

export default defineStories({
  id: 'core/feedback/toast', layer: 'core', covers: ['02:toast'],
  stories: {
    default: { width: 'panel', render: () => <Toast receipt={receipt('3 creators added to Summer Launch')} open ms={6000} onAct={() => undefined} onHide={() => undefined} /> },
    loading: { width: 'panel', render: () => <Toast receipt={receipt('3 creators added to Summer Launch', { state: 'busy' })} open ms={6000} onAct={() => undefined} onHide={() => undefined} /> },
    failed: { width: 'panel', render: () => <Toast receipt={receipt('The export did not finish', { tone: 'bad', act: { label: 'Try again', run: () => Promise.resolve() }, state: 'failed', error: 'The request did not reach the server.' })} open ms={0} onAct={() => undefined} onHide={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <Toast receipt={receipt(`${LONG_NAME} was added to ${LONG_NAME}`)} open ms={20000} onAct={() => undefined} onHide={() => undefined} /> },
    arabic: { width: 'panel', render: () => <Toast receipt={receipt(`${ARABIC_NAME} was added to Summer Launch`)} open={false} ms={6000} onAct={() => undefined} onHide={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <Toast receipt={receipt('Saved', { act: null, tone: 'neutral' })} open={false} ms={6000} onAct={() => undefined} onHide={() => undefined} /> },
  },
})

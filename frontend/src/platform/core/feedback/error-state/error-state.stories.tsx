import { defineStories } from '@/platform/kit/define'
import { failed, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Boundary, ErrorState } from './error-state'

const errorOf = (status: 500 | 0 | 403 | 404) => { const read = failed<null>(status); return read.status === 'failed' ? read.error : null }

export default defineStories({
  id: 'core/feedback/error-state', layer: 'core', covers: ['02:error-state'],
  waived: {
    loading: 'While it tries again its button shows its pressed label. A read that loads draws its skeleton.',
    arabic: 'Its words are written by us. The name of a record is not in it.',
    'no-data': 'It is what stands where data could not be read.',
  },
  stories: {
    default: { width: 'panel', render: () => <ErrorState error={errorOf(500)} what="the pipeline" onRetry={() => undefined} /> },
    refused: { width: 'fill', render: () => <ErrorState error={errorOf(403)} size="page" onRetry={null} /> },
    offline: { width: 'panel', render: () => <ErrorState error={errorOf(0)} what="the pipeline" onRetry={() => undefined} /> },
    missing: { width: 'fill', render: () => <ErrorState error={errorOf(404)} what="this proposal" size="page" back={{ label: 'Proposals', href: '/work/proposals' }} /> },
    broken: { width: 'panel', render: () => <Boundary of="b1" what="this tab"><ErrorState kind="broken" what="this tab" onRetry={() => undefined} /></Boundary> },
    'long-name': { width: 'panel', render: () => <ErrorState error={errorOf(500)} what={LONG_NAME} onRetry={() => undefined} /> },
  },
})

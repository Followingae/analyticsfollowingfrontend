import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { PageHeader } from './page-header'

export default defineStories({
  id: 'core/page/page-header', layer: 'core', covers: ['02:page-header'],
  stories: {
    default: { width: 'fill', render: () => <PageHeader title="Proposals" count={42} noun={{ one: 'proposal', many: 'proposals' }} primary={{ verb: 'newProposal', run: () => undefined }} secondary={{ verb: 'exportRows', run: () => undefined }} more={[{ verb: 'newDeal', run: () => undefined }]} why="kit.sample" /> },
    loading: { width: 'fill', render: () => <PageHeader title="Proposals" count={null} primary={{ verb: 'newProposal', run: () => undefined, press: { verb: 'newProposal', working: true, error: null, retry: () => Promise.resolve('done') } }} /> },
    'long-name': { width: 'fill', render: () => <PageHeader title={LONG_NAME} line={LONG_NAME} count={NINE_DIGITS} primary={{ verb: 'newProposal', run: () => undefined, label: LONG_NAME }} /> },
    arabic: { width: 'fill', render: () => <PageHeader title={ARABIC_NAME} line={ARABIC_LINE} /> },
    'no-data': { width: 'fill', render: () => <PageHeader title="Proposals" /> },
  },
})

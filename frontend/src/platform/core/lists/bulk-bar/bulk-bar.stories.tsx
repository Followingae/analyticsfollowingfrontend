import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BulkBar } from './bulk-bar'

export default defineStories({
  id: 'core/lists/bulk-bar', layer: 'core', covers: ['02:bulk-bar'],
  waived: {
    arabic: 'It says a count, a noun of ours and verbs. The names of the rows are not in it.',
  },
  stories: {
    default: { width: 'panel', render: () => <BulkBar form="docked" count={12} all={false} total={2431} noun={{ one: 'creator', many: 'creators' }} verbs={['addToList', 'assign', 'exportRows']} partly={{ assign: 9 }} onVerb={() => undefined} onClear={() => undefined} onAll={() => undefined} /> },
    loading: { width: 'panel', render: () => <BulkBar form="docked" count={12} all={false} total={null} noun={{ one: 'creator', many: 'creators' }} verbs={['addToList']} onVerb={() => undefined} onClear={() => undefined} press={{ verb: 'addToList', working: true, error: null, retry: () => Promise.resolve('done') }} /> },
    'long-name': { width: 'panel', render: () => <BulkBar form="docked" count={NINE_DIGITS} all total={NINE_DIGITS} noun={{ one: 'creator', many: 'creators' }} summary={<span>{LONG_NAME}</span>} verbs={['addToList', 'assign', 'exportRows', 'markDone', 'nudge']} onVerb={() => undefined} onClear={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <BulkBar form="docked" count={0} all={false} total={null} noun={{ one: 'creator', many: 'creators' }} verbs={['addToList']} onVerb={() => undefined} onClear={() => undefined} /> },
  },
})

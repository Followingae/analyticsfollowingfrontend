import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { InlineField } from './inline-field'

export default defineStories({
  id: 'core/forms/inline-field', layer: 'core', covers: [],
  waived: {
    'no-data': 'A value that is not known is drawn by whoever gives it, as a Dash. The field around it is the same.',
  },
  stories: {
    default: { render: () => <InlineField label="Campaign name" edit={() => <p>Control</p>}><span>Summer Launch</span></InlineField> },
    loading: { render: () => <InlineField label="Campaign name" edit={() => <p>Control</p>} press={{ verb: 'markDone', working: true, error: null, retry: () => Promise.resolve('done') }}><span>Summer Launch</span></InlineField> },
    'read-only': { render: () => <InlineField label="Campaign name" edit={null}><span>Summer Launch</span></InlineField> },
    'long-name': { width: 'panel', render: () => <InlineField label={LONG_NAME} edit={() => <p>Control</p>}><span>{LONG_NAME}</span></InlineField> },
    arabic: { render: () => <InlineField label="Name" edit={() => <p>Control</p>}><span dir="auto">{ARABIC_NAME}</span></InlineField> },
  },
})

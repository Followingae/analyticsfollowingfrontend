import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Checkbox } from './checkbox'

export default defineStories({
  id: 'core/forms/checkbox', layer: 'core', covers: ['02:checkbox'],
  waived: {
    loading: 'A control is drawn with the form it stands in. While the form is read its skeleton stands there.',
    'no-data': 'A box is ticked or not. Not ticked is the story "blocked".',
  },
  stories: {
    default: { width: 'panel', render: () => <Checkbox label="The creator agreed to the usage terms" value onChange={() => undefined} /> },
    some: { width: 'panel', render: () => <Checkbox label="Select all creators" value="some" onChange={() => undefined} form="row" /> },
    blocked: { width: 'panel', render: () => <Checkbox label="Send a copy to the client" value={false} blocked="This client is never emailed by itself" /> },
    'long-name': { width: 'panel', render: () => <Checkbox label={LONG_NAME} description={LONG_NAME} value={false} onChange={() => undefined} /> },
    arabic: { width: 'panel', render: () => <Checkbox label={ARABIC_NAME} value onChange={() => undefined} /> },
  },
})

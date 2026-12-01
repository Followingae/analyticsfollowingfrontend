import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ButtonGroup } from './button-group'

export default defineStories({
  id: 'core/actions/button-group', layer: 'core', covers: ['02:button-group'],
  waived: {
    loading: 'Each button of the group shows its own pressed label. The group has no state.',
    'no-data': 'A group without a button that may be pressed is not drawn.',
  },
  stories: {
    default: { render: () => <ButtonGroup label="View"><span>Day</span><span>Week</span></ButtonGroup> },
    split: { render: () => <ButtonGroup form="split" label="Send" more={['sendProposal', 'exportRows']} onMore={() => undefined}><span>Send for approval</span></ButtonGroup> },
    quantity: { render: () => <ButtonGroup form="quantity" label="Reels" value={2} min={1} max={NINE_DIGITS} onChange={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <ButtonGroup label={LONG_NAME}><span>{LONG_NAME}</span><span>{LONG_NAME}</span></ButtonGroup> },
    arabic: { render: () => <ButtonGroup label={ARABIC_NAME}><span dir="auto">{ARABIC_NAME}</span><span>Two</span></ButtonGroup> },
  },
})

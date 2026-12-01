import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Button } from './button'

export default defineStories({
  id: 'core/actions/button', layer: 'core', covers: ['02:button'],
  waived: {
    'no-data': 'A button always has its label or its name. One that may not be pressed by this role is not drawn.',
  },
  stories: {
    default: { render: () => <Button kind="primary" icon="send">Send proposal</Button> },
    loading: { render: () => <Button kind="primary" icon="send" working="Sending">Send proposal</Button> },
    'long-name': { width: 'panel', render: () => <Button kind="secondary">{LONG_NAME}</Button> },
    arabic: { render: () => <Button kind="secondary">{ARABIC_NAME}</Button> },
    blocked: { render: () => <Button kind="secondary" blocked="Needs a sell price first">Add to proposal</Button> },
    'icon-only': { render: () => <Button kind="ghost" icon="ellipsis" iconOnly="More" /> },
    link: { render: () => <Button kind="ghost" href="/work/creators">All creators</Button> },
  },
})

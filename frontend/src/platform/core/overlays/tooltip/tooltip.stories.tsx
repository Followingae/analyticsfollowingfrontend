import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Tooltip } from './tooltip'

export default defineStories({
  id: 'core/overlays/tooltip', layer: 'core', covers: ['02:tooltip'],
  waived: {
    loading: 'A tooltip says what it was given and loads nothing.',
  },
  stories: {
    default: { render: () => <Tooltip text="Approve" keys="a"><span>Approve</span></Tooltip> },
    'long-name': { render: () => <Tooltip text={LONG_NAME} kind="lines"><span>{LONG_NAME}</span></Tooltip> },
    arabic: { render: () => <Tooltip text={ARABIC_NAME}><span dir="auto">{ARABIC_NAME}</span></Tooltip> },
    'no-data': { render: () => <Tooltip text={null}><span>No tooltip</span></Tooltip> },
    mark: { render: () => <Tooltip mark text="With Talent, 3 days"><span>With Talent</span></Tooltip> },
  },
})

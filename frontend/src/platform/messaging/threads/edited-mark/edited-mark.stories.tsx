import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { EditedMark } from './edited-mark'

export default defineStories({
  id: 'messaging/threads/edited-mark', layer: 'messaging', covers: ['04:edited-mark'],
  waived: {
    loading: 'It draws what it was given. The row that reads it draws the skeleton.',
  },
  stories: {
    default: { render: () => <EditedMark at={at(0, '13:10')} versions={[{ body: 'The shoot is on Wednesday.', at: at(0, '13:00') }, { body: 'The shoot is on Tuesday.', at: at(-1, '18:30') }]} /> },
    'long-name': { render: () => <EditedMark at={at(0, '13:10')} versions={[{ body: LONG_NAME, at: at(0, '13:00') }]} /> },
    arabic: { render: () => <EditedMark at={at(0, '13:10')} versions={[{ body: ARABIC_LINE, at: at(0, '13:00') }]} /> },
    'no-data': { render: () => <EditedMark at={at(0, '13:10')} versions={[]} /> },
  },
})

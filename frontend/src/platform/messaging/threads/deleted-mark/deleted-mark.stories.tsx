import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { DeletedMark } from './deleted-mark'

export default defineStories({
  id: 'messaging/threads/deleted-mark', layer: 'messaging', covers: ['04:deleted-mark'],
  waived: {
    loading: 'It draws what it was given. The row that reads it draws the skeleton.',
  },
  stories: {
    default: { width: 'panel', render: () => <DeletedMark deleted={{ by: 'their own', at: at(0, '13:10'), why: null, original: null }} /> },
    leadership: { width: 'panel', roles: ['founder'], render: () => <DeletedMark deleted={{ by: 'leadership', at: at(0, '13:10'), why: 'It named a person who is not on this account.', original: 'The shoot is on Wednesday.' }} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <DeletedMark deleted={{ by: 'leadership', at: at(0, '13:10'), why: LONG_NAME, original: LONG_NAME }} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <DeletedMark deleted={{ by: 'leadership', at: at(0, '13:10'), why: null, original: ARABIC_LINE }} /> },
    'no-data': { width: 'panel', render: () => <DeletedMark deleted={{ by: 'their own', at: null, why: null, original: null }} /> },
  },
})

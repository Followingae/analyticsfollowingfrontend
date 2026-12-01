import { nothing } from '@/platform/data/small'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MENTIONS, never, teammate } from '@/platform/kit/fixtures/messaging'
import type { Mentions } from './mention-picker.types'
import { MentionPicker } from './mention-picker'

const picker = (id: string, o: Partial<Mentions> = {}) => <MentionPicker text="li" people={() => nothing(`mentions-${id}`, { ...MENTIONS, ...o })} onChoose={() => undefined} onDismiss={() => undefined} />

export default defineStories({
  id: 'messaging/threads/mention-picker', layer: 'messaging', covers: ['04:mention-picker'],
  stories: {
    default: { width: 'panel', render: () => picker('default') },
    away: { width: 'panel', render: () => picker('away', { here: [{ person: teammate(1, { away: true, cover: 'Lina Aziz' }), open: 4, default: false, blocked: null }] }) },
    blocked: { width: 'panel', render: () => picker('blocked', { team: [{ person: teammate(3), open: 2, default: false, blocked: 'They cannot open this' }] }) },
    loading: { width: 'panel', render: () => <MentionPicker text="li" people={() => never('mentions')} onChoose={() => undefined} onDismiss={() => undefined} /> },
    'long-name': { width: 'panel', render: () => picker('long', { here: [{ person: teammate(0, { name: LONG_NAME, role: LONG_NAME }), open: NINE_DIGITS, default: false, blocked: null }] }) },
    arabic: { width: 'panel', render: () => picker('arabic', { here: [{ person: teammate(0, { name: ARABIC_NAME }), open: null, default: false, blocked: null }] }) },
    'no-data': { width: 'panel', render: () => picker('none', { special: [], here: [], me: null, account: [], duty: [], team: [] }) },
  },
})

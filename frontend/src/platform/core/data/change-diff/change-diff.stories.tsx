import type { Change } from '@/platform/data/confirm-spec'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { ChangeDiff } from './change-diff'

const CHANGES: readonly Change[] = [
    { label: 'Stage', from: { state: 'rate_agreed', map: 'booking' }, to: { state: 'contracted', map: 'booking' } },
    { label: 'Due', from: { at: at(2, '17:00') }, to: { at: at(4, '17:00') } },
    { label: 'Owner', from: { ref: { kind: 'person', id: 'person_omar_khalil', name: 'Omar Khalil' } }, to: { ref: { kind: 'person', id: 'person_lina_aziz', name: 'Lina Aziz' } } },
    { label: 'Sell', from: { cents: 2_000_000, side: 'sell' }, to: { cents: 2_400_000, side: 'sell' } },
    { label: 'Creators', from: null, to: { list: ['Sara Haddad', 'Noura Saeed'] } },
  ]

export default defineStories({
  id: 'core/data/change-diff', layer: 'core', covers: ['03:change-diff'],
  waived: {
    loading: 'It draws a change that was read. While it is read the card around it draws its skeleton.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ChangeDiff changes={CHANGES} /> },
    compact: { width: 'panel', render: () => <ChangeDiff changes={CHANGES} form="compact" show={2} /> },
    'long-name': { width: 'panel', render: () => <ChangeDiff changes={[{ label: LONG_NAME, from: LONG_NAME, to: `${LONG_NAME} ${NINE_DIGITS}` }]} /> },
    arabic: { width: 'panel', render: () => <ChangeDiff changes={[{ label: 'Note', from: ARABIC_NAME, to: ARABIC_LINE }]} /> },
    'no-data': { width: 'panel', render: () => <ChangeDiff changes={[]} /> },
  },
})

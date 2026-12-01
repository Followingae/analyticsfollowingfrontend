import type { ReactNode } from 'react'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, NINE_DIGITS, ready, ref, SARA } from '@/platform/kit/fixtures/core'
import type { AgendaItem, HomeProps, Tile } from './home.types'
import { Home } from './home'
import { HomeSkeleton } from './home.skeleton'

type Waiting = HomeProps['waiting'] extends Read<infer T> ? T : never
type Work = HomeProps['work'] extends Read<infer T> ? T : never
const WAITING: Waiting = [{ id: 'w1', node: <p>Approve a price</p> }, { id: 'w2', node: <p>Answer Brand Co</p> }, { id: 'w3', node: <p>Send the guide</p> }]
const TILES: readonly Tile[] = [{ id: 'late', label: 'Late', value: 3, unknown: 'Not counted', href: '/work/content-chase?view=late' }, { id: 'visits', label: 'Visits today', value: 4, unknown: 'Not counted' }]
const WORK: Work = [{ id: 'k1', label: 'Summer Launch', node: <p>12 bookings</p> }, { id: 'k2', label: 'Brand Co', node: <p>2 proposals</p> }]
const AGENDA: readonly AgendaItem[] = [{ ref: ref('calendar_item', 'Visit at Brand Co Cafe'), starts: at(0, '17:00'), ends: at(0, '18:30'), icon: 'mapPin', people: [SARA] }]
const home = (waiting: HomeProps['waiting'], tiles: HomeProps['tiles'], work: HomeProps['work'], title = 'Today') => (
    <Home title={title} greeting={<p>Monday 30 November</p>} primary={{ verb: 'newEntry', run: () => undefined }} waiting={waiting} clear={{ line: 'Nothing waiting on you.', next: 'Next: a visit at 17:00' }}
      tiles={tiles} work={work} watch={ready<ReactNode>(<p>Watch</p>)} agenda={ready(AGENDA)} doors={[{ href: '/work/decisions', label: 'Decisions', icon: 'badgeCheck', count: 4 }]} />
  )

export default defineStories({
  id: 'templates/home', layer: 'templates', covers: ['05:home-template'],
  stories: {
    default: { width: 'fill', render: () => home(ready(WAITING), ready(TILES), ready(WORK)) },
    loading: { width: 'fill', render: () => home(loading(), loading(), loading()) },
    skeleton: { width: 'fill', render: () => <HomeSkeleton bar /> },
    error: { width: 'fill', render: () => home(failed(), failed(), failed()) },
    offline: { width: 'fill', render: () => home(failed(0), failed(0), failed(0)) },
    'no-access': { width: 'fill', render: () => home(failed(403), failed(403), failed(403)) },
    empty: { width: 'fill', render: () => home(ready([]), ready([]), ready([])) },
    'one-item': { width: 'fill', render: () => home(ready(WAITING.slice(0, 1)), ready(TILES.slice(0, 1)), ready(WORK.slice(0, 1))) },
    'ten-thousand': { width: 'fill', render: () => home(ready(many(10_000, (i) => ({ id: `w${i}`, node: null }))), ready(TILES), ready(many(10_000, (i) => ({ id: `k${i}`, label: creatorRef(i).name, node: null })))) },
    'long-name': { width: 'fill', render: () => home(ready(WAITING), ready(TILES.map((t) => ({ ...t, label: LONG_NAME, value: NINE_DIGITS }))), ready(WORK.map((w) => ({ ...w, label: LONG_NAME }))), LONG_NAME) },
    arabic: { width: 'fill', render: () => home(ready(WAITING), ready(TILES), ready([{ id: 'k1', label: ARABIC_NAME, node: <p dir="auto">{ARABIC_LINE}</p> }])) },
    phone: { width: 'fill', render: () => home(ready(WAITING), ready(TILES), ready(WORK)) },
  },
})

import { useListState, type FilterDef, type ViewDef } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { at, TODAY } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, ready, ref } from '@/platform/kit/fixtures/core'
import type { CalendarEvent, CalendarProps } from './calendar.types'
import { Calendar } from './calendar'
import { CalendarSkeleton } from './calendar.skeleton'

const VIEWS: readonly ViewDef[] = [{ id: 'all', label: 'All', own: false }]
const FILTERS: readonly FilterDef[] = [{ key: 'kind', label: 'Kind', kind: 'choices', options: [{ value: 'visit', label: 'Visits' }] }]
const event = (i: number, name = `Visit of ${creatorRef(i).name}`): CalendarEvent => ({ ref: ref('calendar_item', `${name} ${i}`), title: name, starts: at(i % 7, '17:00'), ends: at(i % 7, '18:30'), allDay: i % 5 === 4, tone: 'neutral', icon: 'mapPin', people: [creatorRef(i)], movable: i % 2 === 0, clashes: i % 7 === 3 })
function Sample({ events, view = 'week' }: { events: Read<readonly CalendarEvent[]>; view?: CalendarProps['view'] }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS })
    return <Calendar title="Calendar" view={view} day={TODAY} events={events} state={state} filters={FILTERS} peek={(e) => <p dir="auto">{e.title}</p>} create={{ verb: 'newEntry', run: () => undefined }} onMove={() => undefined} onView={() => undefined} />
  }

export default defineStories({
  id: 'templates/calendar', layer: 'templates', covers: ['05:calendar-template'],
  stories: {
    default: { width: 'fill', render: () => <Sample events={ready(many(8, (i) => event(i)))} /> },
    loading: { width: 'fill', render: () => <Sample events={loading()} /> },
    skeleton: { width: 'fill', render: () => <CalendarSkeleton view="week" /> },
    error: { width: 'fill', render: () => <Sample events={failed()} /> },
    offline: { width: 'fill', render: () => <Sample events={failed(0)} /> },
    'no-access': { width: 'fill', render: () => <Sample events={failed(403)} /> },
    empty: { width: 'fill', render: () => <Sample events={ready([])} view="month" /> },
    'one-item': { width: 'fill', render: () => <Sample events={ready([event(0)])} view="day" /> },
    'ten-thousand': { width: 'fill', render: () => <Sample events={ready(many(10_000, (i) => event(i)))} view="month" /> },
    'long-name': { width: 'fill', render: () => <Sample events={ready([event(0, LONG_NAME)])} /> },
    arabic: { width: 'fill', render: () => <Sample events={ready([event(0, ARABIC_NAME)])} /> },
    phone: { width: 'fill', render: () => <Sample events={ready(many(8, (i) => event(i)))} view="agenda" /> },
  },
})

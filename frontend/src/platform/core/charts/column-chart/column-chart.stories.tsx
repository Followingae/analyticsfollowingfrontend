import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import type { ColumnDatum } from './column-chart.types'
import { ColumnChart, ColumnChartSkeleton } from './column-chart'

const MONTHS: readonly ColumnDatum[] = [
    { id: 'jul', label: 'Jul', value: 18, before: 12 }, { id: 'aug', label: 'Aug', value: 24, before: 20 }, { id: 'sep', label: 'Sep', value: 0, before: 22 },
    { id: 'oct', label: 'Oct', value: 42, before: 30 }, { id: 'nov', label: 'Nov', value: 51, before: 38, current: true }, { id: 'dec', label: 'Dec', value: 12, open: true },
  ]

export default defineStories({
  id: 'core/charts/column-chart', layer: 'core', covers: ['01:column-chart', '02:bar-columns'],
  waived: {
    arabic: 'Its labels are periods, written by us.',
  },
  stories: {
    default: { width: 'panel', render: () => <ColumnChart label="Bookings by month" data={MONTHS} format="count" height={160} series={{ now: 'This year', before: 'Last year' }} /> },
    loading: { width: 'panel', render: () => <ColumnChartSkeleton height={160} columns={6} /> },
    selected: { width: 'panel', render: () => <ColumnChart label="Bookings by month" data={MONTHS} format="count" target={{ value: 40, label: 'Target' }} selected="oct" onSelect={() => undefined} /> },
    money: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ColumnChart label="Sold by month" data={MONTHS.map((m) => ({ ...m, value: m.value === null ? null : m.value * 1_000_000, before: undefined }))} format={{ money: 'sell' }} height={240} /> },
    'long-name': { width: 'panel', render: () => <ColumnChart label={LONG_NAME} data={MONTHS.map((m) => ({ ...m, label: LONG_NAME.slice(0, 20), value: NINE_DIGITS }))} format="count" /> },
    'no-data': { width: 'panel', render: () => <ColumnChart label="Bookings by month" data={MONTHS.map((m) => ({ ...m, value: null, before: null }))} format="count" /> },
  },
})

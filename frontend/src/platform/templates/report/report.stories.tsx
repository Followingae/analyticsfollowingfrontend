import type { ReactNode } from 'react'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, creatorRef, failed, loading, LONG_NAME, many, ready } from '@/platform/kit/fixtures/core'
import type { MoneyTile, ReportProps, Tile } from './report.types'
import { Report } from './report'
import { ReportSkeleton } from './report.skeleton'

const STRIP: readonly (Tile | MoneyTile)[] = [{ id: 'booked', label: 'Booked', value: 42, unknown: 'Not counted', change: { by: 12, since: 'since October', goodWhen: 'up' } }, { id: 'late', label: 'Late', value: 3, unknown: 'Not counted' }, { id: 'sold', label: 'Sold', cents: 24_000_000, side: 'sell', unknown: 'Not known' }]
const PERIOD: NonNullable<ReportProps['period']> = { value: 'month', options: [{ value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }], compare: true, set: () => undefined }
const report = (main: Read<ReactNode>, strip: ReportProps['strip'] = STRIP, more: Partial<ReportProps> = {}) => (
    <Report title="Delivery" period={PERIOD} strip={strip} main={main} side={ready<ReactNode>(<p>Side</p>)} table={<p>Table</p>} secondary={{ verb: 'exportRows', run: () => undefined }} {...more} />
  )

export default defineStories({
  id: 'templates/report', layer: 'templates', covers: ['05:report-template'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => report(ready<ReactNode>(<p>Chart</p>)) },
    loading: { width: 'fill', render: () => report(loading()) },
    skeleton: { width: 'fill', render: () => <ReportSkeleton strip={3} side /> },
    error: { width: 'fill', render: () => report(failed()) },
    offline: { width: 'fill', render: () => report(failed(0)) },
    'no-access': { width: 'fill', render: () => report(failed(403)) },
    empty: { width: 'fill', render: () => report(ready<ReactNode>(null), STRIP.map((t) => ('cents' in t ? { ...t, cents: null } : { ...t, value: null })), { table: undefined }) },
    'one-item': { width: 'fill', render: () => report(ready<ReactNode>(<p>Chart</p>), STRIP.slice(0, 1)) },
    'ten-thousand': { width: 'fill', render: () => report(ready<ReactNode>(<p>Chart</p>), STRIP, { table: <ul>{many(10_000, (i) => <li key={i}>{creatorRef(i).name}</li>)}</ul> }) },
    wall: { width: 'fill', render: () => report(ready<ReactNode>(<p>Chart</p>), STRIP.filter((t): t is Tile => !('cents' in t)), { wall: true, period: undefined, secondary: undefined }) },
    'long-name': { width: 'fill', render: () => report(ready<ReactNode>(<p>{LONG_NAME}</p>), STRIP.map((t) => ({ ...t, label: LONG_NAME })), { title: LONG_NAME, line: LONG_NAME }) },
    arabic: { width: 'fill', render: () => report(ready<ReactNode>(<p dir="auto">{ARABIC_LINE}</p>), STRIP, { title: ARABIC_NAME }) },
    phone: { width: 'fill', render: () => report(ready<ReactNode>(<p>Chart</p>)) },
  },
})

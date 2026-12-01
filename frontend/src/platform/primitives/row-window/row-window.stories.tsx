'use client'
import { useRef, type CSSProperties } from 'react'
import { defineStories } from '@/platform/kit/define'
import { useRowHeight, useRowWindow } from './row-window'

const PEOPLE = ['Sara Haddad', 'Omar Khalil', 'Lina Aziz', 'Noura Saeed', 'Yousef Rahman'] as const
const gap = (height: number) => ({ '--gap': `${height}px` }) as CSSProperties
const count = (n: number): string => new Intl.NumberFormat('en-GB').format(n)
/** A list of one row height. The probe is one empty row out of sight; the two gaps are empty leaves, so a scroll changes a custom property on nothing that has rows. */
function Rows({ total, box }: { total: number; box: boolean }) {
  const rows = useRef<HTMLDivElement>(null), probe = useRef<HTMLDivElement>(null)
  const height = useRowHeight(probe), at = useRowWindow(rows, total, height)
  const list = (
    <div ref={rows} role="list" aria-label={`${count(total)} rows`} className="relative">
      <div ref={probe} aria-hidden className="invisible absolute h-row w-px" />
      <div aria-hidden style={gap(at.before)} className="h-(--gap)" />
      {Array.from({ length: at.end - at.start }, (_, i) => at.start + i).map((n) => (
        <div key={n} role="listitem" className="flex h-row items-center gap-s3 border-b border-line px-cell text-body">
          <span className="w-16 text-small text-ink-3 tabular-nums">{count(n + 1)}</span>
          <span className="truncate">{PEOPLE[n % PEOPLE.length]}</span>
        </div>
      ))}
      <div aria-hidden style={gap(at.after)} className="h-(--gap)" />
    </div>
  )
  return (
    <div className="flex flex-col gap-s3">
      <p className="text-small text-ink-2" aria-live="off">{total === 0 ? 'No rows, so nothing is drawn.' : `${count(at.end - at.start)} of ${count(total)} rows are in the page, from row ${count(at.start + 1)}.`}</p>
      {box ? <div role="group" aria-label="Rows in their own box" tabIndex={0} className="h-80 overflow-y-auto rounded-card border border-line bg-surface">{list}</div> : <div className="rounded-card border border-line bg-surface">{list}</div>}
    </div>
  )
}
export default defineStories({
  id: 'primitives/row-window', layer: 'primitives', covers: [],
  density: true,
  do: ['Give every row of one list the same height class, and the probe that same class.', 'Draw the two gaps as empty leaves around the rows.', 'Keep the row that has the focus in the document when it leaves the window.'],
  dont: ['Never measure a row: one height per density, read once from the probe.', 'Never use it for rows of varying height. Those take content-visibility.', 'Never set the height of a gap on the element that holds the rows.'],
  waived: { disabled: 'A window cannot be switched off: with no rows or no height it draws nothing, which the story "none" shows.' },
  stories: {
    default: { width: 'panel', render: () => <Rows total={5_000} box /> },
    short: { width: 'panel', render: () => <Rows total={3} box /> },
    none: { width: 'panel', render: () => <Rows total={0} box /> },
    page: { alone: true, render: () => <main className="flex flex-col gap-s4 p-inset-page"><h1 className="text-title">Rows on the page itself</h1><Rows total={10_000} box={false} /></main> },
  },
})

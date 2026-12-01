'use client'
import { useState } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { ToastItem, ToastRegion } from './toast-region'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer'
const ACT = 'ms-auto inline-flex h-control-sm shrink-0 items-center rounded-full px-s3 text-label text-ink state-layer'
const DISC = 'flex size-6 shrink-0 items-center justify-center rounded-full bg-tone-good-wash text-tone-good-ink'
const LINES = ['Sara Haddad added to the Summer Launch shortlist', 'Omar Khalil added to the Summer Launch shortlist', 'Lina Aziz added to the Summer Launch shortlist']
interface Line { id: number; text: string; state: 'open' | 'closed' }

function Receipt({ text, state, onUndo, onExited }: { text: string; state?: 'open' | 'closed'; onUndo?: () => void; onExited?: () => void }) {
  return (
    <ToastItem state={state} onExited={onExited}>
      <span className={DISC}><Glyph icon="check" size="glyph" weight="bold" /></span>
      <span className="min-w-0" dir="auto" data-fp-user="">{text}</span>
      {onUndo ? <button type="button" className={ACT} onClick={onUndo}>Undo</button> : null}
    </ToastItem>
  )
}
/** A button adds a receipt, Undo makes it leave, and the line beside the button says whether its time is counted. */
function Live() {
  const [lines, setLines] = useState<readonly Line[]>([]), [waits, setWaits] = useState(false)
  const add = () => setLines((now) => (now.length >= LINES.length ? now : [...now, { id: now.length, text: LINES[now.length] ?? '', state: 'open' }]))
  return (
    <div className="flex flex-wrap items-center gap-s3">
      <button type="button" className={BTN} onClick={add}>Add to the shortlist</button>
      <span className="text-small text-ink-2">{waits ? 'The clock waits' : 'The clock runs'}</span>
      <ToastRegion label="What was done" onPause={() => setWaits(true)} onResume={() => setWaits(false)}>
        {lines.map((l) => <Receipt key={l.id} text={l.text} state={l.state} onUndo={() => setLines((now) => now.map((x) => (x.id === l.id ? { ...x, state: 'closed' } : x)))} onExited={() => setLines((now) => now.filter((x) => x.id !== l.id))} />)}
      </ToastRegion>
    </div>
  )
}
const Still = ({ lines }: { lines: readonly string[] }) => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="text-title">Receipts</h1><ToastRegion label="What was done">{lines.map((t, i) => <Receipt key={t} text={t} onUndo={i === lines.length - 1 ? () => undefined : undefined} />)}</ToastRegion></main>

export default defineStories({
  id: 'primitives/toast-region', layer: 'primitives', covers: [],
  waived: { disabled: 'A receipt has no disabled form: an act that can no longer be pressed is not drawn, and the receipt stays what it is.' },
  do: ['Stand one region in a root, even while it is empty.', 'Stop counting a receipt on onPause and go on at onResume.', 'Take a closed item out of the list when onExited says so.'],
  dont: ['Never an error only here: it is shown where it happened.', 'Never more than three at once.', 'Never a question: a receipt reports.'],
  stories: {
    default: {
      play: [{ press: 'Enter', expect: 'text=Sara Haddad added to the Summer Launch shortlist' }, { press: 'Tab', expect: 'text=The clock waits' }, { press: 'Shift+Tab', expect: 'text=The clock runs' }, { press: 'Tab', expect: 'focus=Undo' }, { press: 'Enter', expect: 'gone=Sara Haddad added' }],
      render: () => <Live />,
    },
    three: { alone: true, render: () => <Still lines={LINES} /> },
    long: {
      alone: true,
      render: () => <Still lines={['Noura Saeed and 123,456,789 more creators were added to the shortlist of the Summer Launch of Brand Co', 'تمت إضافة يوسف رحمن إلى القائمة']} />,
    },
  },
})

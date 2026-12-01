'use client'
import { defineStories } from '@/platform/kit/define'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger } from './sheet'
import type { SheetContentProps } from './sheet.types'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer disabled:text-ink-3'
const MAIN = 'inline-flex h-control items-center rounded-full px-s4 text-label lime-layer lime-edge'
const FACTS = [['Client', 'Brand Co'], ['Campaign', 'Summer Launch'], ['Owner', 'Account manager'], ['Visit', 'Thu 17:00'], ['Pieces', 'One reel, three stories'], ['Status', 'Brief sent']] as const
const ROWS = ['Brief sent', 'Visit booked for Thu 17:00', 'Draft received', 'Changes asked for', 'Second draft received', 'Approved', 'Posted', 'Proof received', 'Report sent', 'Paid', 'Thanked', 'Closed']

function Record({ size, open = false, disabled = false, long = false }: { size?: SheetContentProps['size']; open?: boolean; disabled?: boolean; long?: boolean }) {
  return (
    <Sheet defaultOpen={open}>
      <SheetTrigger disabled={disabled} className={BTN}>Open booking</SheetTrigger>
      <SheetPortal>
        <SheetOverlay />
        <SheetContent size={size}>
          <div className="flex items-start justify-between gap-s4 border-b border-line p-s5">
            <div className="flex min-w-0 flex-col gap-s1">
              <SheetTitle>{long ? 'Lina Aziz for the Summer Launch of Brand Co, the reel and the three stories of the first week' : 'Lina Aziz, Summer Launch'}</SheetTitle>
              <SheetDescription>{long ? <span dir="auto" data-fp-user="">{'حجز لينا عزيز لحملة الصيف'}</span> : 'Booking of Brand Co'}</SheetDescription>
            </div>
            <SheetClose className={BTN}>Close</SheetClose>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-s5 focus-inset" tabIndex={0} role="group" aria-label="Booking">
            <dl className="grid grid-cols-2 gap-s3 text-body">{FACTS.map(([k, v]) => <div key={k} className="flex flex-col"><dt className="text-caption text-ink-3">{k}</dt><dd>{v}</dd></div>)}</dl>
            <ul className="flex flex-col pt-s5">{ROWS.map((r) => <li key={r} className="flex min-h-row-s items-center border-b border-line text-body">{r}</li>)}</ul>
          </div>
          <div className="flex justify-end gap-s2 border-t border-line p-s4"><SheetClose data-primary="" className={MAIN}>Mark as posted</SheetClose></div>
        </SheetContent>
      </SheetPortal>
    </Sheet>
  )
}

export default defineStories({
  id: 'primitives/sheet', layer: 'primitives', covers: [],
  do: ['Give every panel a SheetTitle: it is the name that is read when it opens.', 'Put the scrim and the panel in one SheetPortal.', 'Keep the header and the foot in place and let the body between them scroll.'],
  dont: ['Never a sheet for a question that must be answered: that is a dialog.', 'Never a second sheet over a sheet.'],
  stories: {
    default: { play: [{ press: 'Enter', expect: 'open=Lina Aziz, Summer Launch' }, { press: 'Escape', expect: 'focus=Open booking' }], render: () => <Record /> },
    disabled: { render: () => <Record disabled /> },
    open: { alone: true, play: [{ press: 'Tab', expect: 'focus=Booking' }, { press: 'Escape', expect: 'gone=Booking of Brand Co' }], render: () => <Record open /> },
    small: { alone: true, render: () => <Record open size="sm" /> },
    wide: { alone: true, render: () => <Record open size="wide" long /> },
  },
})

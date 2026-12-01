'use client'
import { useState } from 'react'
import { defineStories } from '@/platform/kit/define'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHandle, DrawerOverlay, DrawerPortal, DrawerTitle, warmDrawer } from './drawer'
// The stories bring the parts along, so a story that starts open stands when the page does and a test never looks at it too early.
// In the product nothing imports this file: there the parts arrive when a drawer first opens.
import './drawer-parts'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer disabled:text-ink-3'
const MAIN = 'inline-flex h-control items-center rounded-full px-s4 text-label lime-layer lime-edge'
const FIELD = 'h-field w-full rounded-control border border-line-strong bg-surface px-s3 text-body text-ink'
const LISTS = ['Summer Launch, first round', 'Summer Launch, second round', 'Autumn range, shortlist', 'Autumn range, reserves', 'Brand Co, always on', 'Brand Co, launch week', 'Winter range, shortlist', 'Winter range, reserves', 'Spring range, shortlist', 'Spring range, reserves', 'Brand Co, store opening', 'Brand Co, anniversary', 'Brand Co, the long list of everybody who was ever asked', 'Reserves of the reserves']

function Rename({ start = false, disabled = false, long = false }: { start?: boolean; disabled?: boolean; long?: boolean }) {
  const [open, setOpen] = useState(start)
  return (
    <>
      <button type="button" disabled={disabled} className={BTN} onClick={() => setOpen(true)} onPointerEnter={warmDrawer} onFocus={warmDrawer}>Rename list</button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerPortal>
          <DrawerOverlay />
          <DrawerContent>
            <DrawerHandle />
            <div className="flex flex-col gap-s1 p-s4 pb-s3">
              <DrawerTitle>{long ? 'Choose the lists that Sara Haddad of Brand Co may open during the Summer Launch' : 'Rename the list'}</DrawerTitle>
              <DrawerDescription>{long ? <span dir="auto" data-fp-user="">{'قائمة المبدعين لحملة الصيف'}</span> : 'Everybody who can see the list sees the new name.'}</DrawerDescription>
            </div>
            {long ? (
              <div className="min-h-0 flex-1 overflow-y-auto border-y border-line px-s4 focus-inset" tabIndex={0} role="group" aria-label="Lists">
                <ul className="flex flex-col">{LISTS.map((n) => <li key={n} className="flex min-h-row-s items-center border-b border-line text-body last:border-b-0">{n}</li>)}</ul>
              </div>
            ) : <label className="flex flex-col gap-s2 px-s4 text-label text-ink">Name<input className={FIELD} defaultValue="Summer Launch shortlist" /></label>}
            <div className="flex justify-end gap-s2 p-s4"><DrawerClose className={BTN}>Cancel</DrawerClose><DrawerClose data-primary="" className={MAIN}>{long ? 'Save lists' : 'Save name'}</DrawerClose></div>
          </DrawerContent>
        </DrawerPortal>
      </Drawer>
    </>
  )
}

export default defineStories({
  id: 'primitives/drawer', layer: 'primitives', covers: [],
  do: ['Open it from outside with open and onOpenChange.', 'Call warmDrawer when the pointer or the focus comes to what opens it.', 'Always draw a DrawerClose: dragging is never the only way out.'],
  dont: ['Never on a screen wider than a phone: there it is a dialog.', 'Never draw something outside the Drawer that only stands when it has loaded.'],
  stories: {
    default: { play: [{ press: 'Enter', expect: 'open=Rename the list' }, { press: 'Tab', expect: 'focus=Summer Launch shortlist' }, { press: 'Escape', expect: 'focus=Rename list' }], render: () => <Rename /> },
    disabled: { render: () => <Rename disabled /> },
    open: { alone: true, play: [{ press: 'Escape', expect: 'gone=Everybody who can see' }], render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A drawer, open</h1><Rename start /></main> },
    long: { alone: true, render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A long drawer, open</h1><Rename start long /></main> },
  },
})

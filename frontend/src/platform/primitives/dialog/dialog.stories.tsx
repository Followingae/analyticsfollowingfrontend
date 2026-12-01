'use client'
import { defineStories } from '@/platform/kit/define'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from './dialog'
import type { DialogContentProps } from './dialog.types'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer disabled:text-ink-3'
const MAIN = 'inline-flex h-control items-center rounded-full px-s4 text-label lime-layer lime-edge'
const FIELD = 'h-field w-full rounded-control border border-line-strong bg-surface px-s3 text-body text-ink'
const NOTES = ['Summer Launch, first round', 'Summer Launch, second round', 'Autumn range, shortlist', 'Autumn range, reserves', 'Brand Co, always on', 'Brand Co, launch week', 'Winter range, shortlist', 'Winter range, reserves', 'Spring range, shortlist', 'Spring range, reserves', 'Brand Co, store opening', 'Brand Co, anniversary']

function Rename({ size, open = false, disabled = false }: { size?: DialogContentProps['size']; open?: boolean; disabled?: boolean }) {
  return (
    <Dialog defaultOpen={open}>
      <DialogTrigger disabled={disabled} className={BTN}>Rename list</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent size={size}>
          <div className="flex flex-col gap-s1 p-s5 pb-s4"><DialogTitle>Rename the list</DialogTitle><DialogDescription>Everybody who can see the list sees the new name.</DialogDescription></div>
          <label className="flex flex-col gap-s2 px-s5 text-label text-ink">Name<input className={FIELD} defaultValue="Summer Launch shortlist" /></label>
          <div className="flex justify-end gap-s2 p-s5"><DialogClose className={BTN}>Cancel</DialogClose><DialogClose data-primary="" className={MAIN}>Save name</DialogClose></div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
function Long() {
  return (
    <Dialog defaultOpen>
      <DialogTrigger className={BTN}>Choose lists</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent size="lg">
          <div className="flex flex-col gap-s1 p-s5 pb-s4">
            <DialogTitle>Choose the lists that Sara Haddad of Brand Co may open during the Summer Launch and after it</DialogTitle>
            <DialogDescription><span dir="auto" data-fp-user="">{'قائمة المبدعين لحملة الصيف'}</span></DialogDescription>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto border-y border-line px-s5 focus-inset" tabIndex={0} role="group" aria-label="Lists">
            <ul className="flex flex-col">{NOTES.map((n) => <li key={n} className="flex min-h-row-s items-center border-b border-line text-body last:border-b-0">{n}</li>)}</ul>
          </div>
          <div className="flex justify-end gap-s2 p-s5"><DialogClose className={BTN}>Cancel</DialogClose><DialogClose data-primary="" className={MAIN}>Save lists</DialogClose></div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
function Told() {
  return (
    <Dialog defaultOpen>
      <DialogTrigger className={BTN}>What changed</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent size="sm">
          <div className="flex flex-col gap-s1 p-s5 pb-s4"><DialogTitle>The list was renamed</DialogTitle><DialogDescription>Omar Khalil renamed it to Summer Launch shortlist.</DialogDescription></div>
          <div className="flex justify-end p-s5 pt-0"><DialogClose className={BTN}>Done</DialogClose></div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

export default defineStories({
  id: 'primitives/dialog', layer: 'primitives', covers: [],
  do: ['Give every panel a DialogTitle: it is the name that is read when it opens.', 'Put the scrim and the panel in one DialogPortal.', 'Let the first field take the focus, never the primary action.'],
  dont: ['Never open a panel from a panel: the second one waits.', 'Never set a padding on the panel for a body that scrolls: the header and the foot stay, the body moves.'],
  stories: {
    default: { play: [{ press: 'Enter', expect: 'open=Rename the list' }, { press: 'Escape', expect: 'focus=Rename list' }], render: () => <Rename /> },
    disabled: { render: () => <Rename disabled /> },
    open: { alone: true, play: [{ press: 'Tab', expect: 'focus=Cancel' }, { press: 'Escape', expect: 'gone=Everybody who can see' }], render: () => <Rename open /> },
    small: { alone: true, render: () => <Told /> },
    long: { alone: true, render: () => <Long /> },
  },
})

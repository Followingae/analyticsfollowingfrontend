'use client'
import { defineStories } from '@/platform/kit/define'
import { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger } from './popover'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer disabled:text-ink-3'
const PICK = 'flex min-h-row-s w-full items-center rounded-control px-s2 text-start text-body text-ink state-layer focus-inset'
const SIZES = ['Nano', 'Micro', 'Mid', 'Macro']
const MANY = ['Abu Dhabi', 'Ajman', 'Al Ain', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah', 'Umm Al Quwain', 'Riyadh', 'Jeddah', 'Dammam', 'Doha', 'Manama', 'Muscat', 'Kuwait City', 'Cairo', 'Amman', 'Beirut']

function Sizes({ open = false, disabled = false, modal = false }: { open?: boolean; disabled?: boolean; modal?: boolean }) {
  return (
    <Popover defaultOpen={open} modal={modal}>
      <PopoverTrigger disabled={disabled} className={BTN}>Size</PopoverTrigger>
      <PopoverContent align="start" aria-label="Size of the audience">
        <div className="flex flex-col gap-s1">
          {SIZES.map((s) => <PopoverClose key={s} className={PICK}>{s}</PopoverClose>)}
        </div>
      </PopoverContent>
    </Popover>
  )
}
function Places() {
  return (
    <Popover defaultOpen modal>
      <PopoverAnchor className="flex w-fit items-center gap-s2 rounded-control border border-line-strong p-s1 ps-s3 text-body">
        Sara Haddad lives in
        <PopoverTrigger className={BTN}>Choose a city</PopoverTrigger>
      </PopoverAnchor>
      <PopoverContent align="start" aria-label="Cities">
        <p className="pb-s2 text-caption text-ink-3"><span dir="auto" data-fp-user="">{'المدن التي يعمل فيها المبدعون'}</span></p>
        <div className="flex flex-col gap-s1">{MANY.map((s) => <PopoverClose key={s} className={PICK}>{s}</PopoverClose>)}</div>
      </PopoverContent>
    </Popover>
  )
}

export default defineStories({
  id: 'primitives/popover', layer: 'primitives', covers: [], density: true,
  do: ['Name the panel with aria-label when nothing in it is a heading.', 'Use PopoverAnchor when it should stand beside something wider than its button.', 'Say modal where the page behind must wait: a list to pick from on a phone.'],
  dont: ['Never a decision in a popover: that is a dialog.', 'Never hold the only way to something in it: a panel can be closed by a press anywhere.'],
  stories: {
    default: { play: [{ press: 'Enter', expect: 'open=Micro' }, { press: 'Tab', expect: 'focus=Micro' }, { press: 'Escape', expect: 'focus=Size' }], render: () => <Sizes /> },
    disabled: { render: () => <Sizes disabled /> },
    // Open stories are modal: with the page behind in reach Radix still keeps Tab inside the panel, and the walk of the keyboard test counts the page as never reached.
    modal: { alone: true, play: [{ press: 'Tab', expect: 'focus=Micro' }, { press: 'Escape', expect: 'gone=Macro' }], render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A panel, open</h1><Sizes open modal /></main> },
    beside: { alone: true, render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A panel, open, the page still in reach</h1><Sizes open /></main> },
    long: { alone: true, render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A long panel, beside its anchor</h1><Places /></main> },
  },
})

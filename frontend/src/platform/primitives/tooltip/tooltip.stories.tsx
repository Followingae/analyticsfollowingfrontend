'use client'
import type { ReactNode } from 'react'
import { defineStories } from '@/platform/kit/define'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'
import type { TooltipContentProps } from './tooltip.types'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer aria-disabled:text-ink-3'
const KEY = 'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-ink-inverse px-s1 text-caption'

function Tip({ label, text, side, open, blocked = false }: { label: string; text: ReactNode; side?: TooltipContentProps['side']; open?: boolean; blocked?: boolean }) {
  return (
    <Tooltip open={open}>
      <TooltipTrigger aria-disabled={blocked ? true : undefined} className={BTN}>{label}</TooltipTrigger>
      <TooltipContent side={side}>{text}</TooltipContent>
    </Tooltip>
  )
}
const Keyed = () => <span className="flex items-center gap-s2">Approve<kbd className={KEY}>A</kbd></span>

export default defineStories({
  id: 'primitives/tooltip', layer: 'primitives', covers: [],
  do: ['Stand one TooltipProvider in the root and every tooltip under it.', 'Give it to an element that takes the focus: it opens for the keyboard too.', 'Say why a control cannot be pressed now, on a control that keeps the focus.'],
  dont: ['Never the only home of something a person needs to act: a finger never sees it.', 'Never a paragraph, and never something to press.', 'Never on a control that is disabled for the browser: it hears nothing.'],
  stories: {
    default: {
      play: [{ press: 'Shift', expect: 'open=Copy the link of this list' }, { press: 'Escape', expect: 'gone=Copy the link of this list' }],
      render: () => <TooltipProvider><div className="flex flex-wrap gap-s3"><Tip label="Copy link" text="Copy the link of this list" /><Tip label="Approve" text={<Keyed />} /></div></TooltipProvider>,
    },
    disabled: {
      play: [{ press: 'Shift', expect: 'open=Add the visit times first' }],
      render: () => <TooltipProvider><Tip blocked label="Send brief" text="Add the visit times first" /></TooltipProvider>,
    },
    open: {
      alone: true,
      render: () => (
        <TooltipProvider>
          <main className="flex min-h-dvh flex-col gap-s6 bg-paper p-inset-page">
            <h1 className="text-title">Tooltips, open</h1>
            <div className="grid flex-1 grid-cols-1 place-items-center gap-s8 md:grid-cols-2">
              <Tip open side="top" label="Top" text="Approve" />
              <Tip open side="bottom" label="With a key" text={<Keyed />} />
              <Tip open side="bottom" label="Several lines" text="Monday 30 November 2026, 14:05, changed by the account manager of Brand Co after the second draft of the Summer Launch" />
              <Tip open side="top" label="Arabic" text={<span dir="auto" data-fp-user="">{'تمت الموافقة على المحتوى'}</span>} />
            </div>
          </main>
        </TooltipProvider>
      ),
    },
  },
})

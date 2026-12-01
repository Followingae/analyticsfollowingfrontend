'use client'
import { useState } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuItemIndicator, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from './dropdown-menu'

const BTN = 'inline-flex h-control items-center rounded-full border border-line-strong px-s4 text-label text-ink state-layer disabled:text-ink-3'
const KEY = 'ms-auto inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-line-strong px-s1 text-caption text-ink-2'
const END = 'ms-auto inline-flex text-ink-2'
const LISTS = ['Summer Launch shortlist', 'Autumn range', 'Brand Co, always on']

function Row({ disabled = false, open = false }: { disabled?: boolean; open?: boolean }) {
  return (
    <DropdownMenu defaultOpen={open}>
      <DropdownMenuTrigger disabled={disabled} className={BTN}>More</DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Lina Aziz</DropdownMenuLabel>
          <DropdownMenuItem><Glyph icon="externalLink" />Open in a new tab</DropdownMenuItem>
          <DropdownMenuItem><Glyph icon="copy" />Copy link<kbd className={KEY}>C</kbd></DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger><Glyph icon="plus" />Add to a list<span className={END}><Glyph icon="chevronRight" /></span></DropdownMenuSubTrigger>
            <DropdownMenuSubContent>{LISTS.map((l) => <DropdownMenuItem key={l}>{l}</DropdownMenuItem>)}</DropdownMenuSubContent>
          </DropdownMenuSub>
          {/* Blocked for now: it keeps the focus, so the reason under it is read, and a press does nothing. */}
          <DropdownMenuItem aria-disabled onSelect={(e: Event) => e.preventDefault()}><Glyph icon="send" /><span className="flex flex-col"><span>Send brief</span><span className="text-caption">Add the visit times first</span></span></DropdownMenuItem>
          <DropdownMenuItem disabled><Glyph icon="pencilLine" />Change the rate</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem kind="destructive"><Glyph icon="trash2" />Remove from the proposal</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
function View() {
  const [sort, setSort] = useState('name'), [posts, setPosts] = useState(true), [rates, setRates] = useState(false)
  const tick = <DropdownMenuItemIndicator><Glyph icon="check" weight="bold" /></DropdownMenuItemIndicator>
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={BTN}>View</DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="name">{tick}Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="size">{tick}Size of the audience</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="added">{tick}<span dir="auto" data-fp-user="">{'تاريخ الإضافة'}</span></DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Show</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={posts} onCheckedChange={setPosts}>{tick}Recent posts</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={rates} onCheckedChange={setRates}>{tick}The rates of the last twelve months, every deliverable in a column of its own</DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default defineStories({
  id: 'primitives/dropdown-menu', layer: 'primitives', covers: [],
  do: [
    'Put the mark of a ticked or chosen row in a DropdownMenuItemIndicator.',
    'A row that cannot be pressed for now takes aria-disabled and says why under its label: it keeps the focus, so the reason is read.',
    'Put what cannot be taken back last, after a separator.',
  ],
  dont: ['Never a row for an action the role can never take: it is not drawn.', 'Never more than one second panel deep.', 'Never disabled for a row whose reason a person must read: the arrows skip it.'],
  stories: {
    default: {
      play: [
        { press: 'Enter', expect: 'open=Open in a new tab' }, { press: 'ArrowDown', expect: 'focus=Copy link' }, { press: 'ArrowDown', expect: 'focus=Add to a list' }, { press: 'ArrowRight', expect: 'focus=Summer Launch shortlist' },
        { press: 'ArrowLeft', expect: 'focus=Add to a list' }, { press: 'ArrowDown', expect: 'focus=Add the visit times first' }, { press: 'Enter', expect: 'open=Open in a new tab' }, { press: 'ArrowDown', expect: 'focus=Remove from the proposal' },
        { press: 'Escape', expect: 'focus=More' },
      ],
      render: () => <Row />,
    },
    disabled: { render: () => <Row disabled /> },
    open: { alone: true, render: () => <main className="min-h-dvh bg-paper p-inset-page"><h1 className="pb-s4 text-title">A menu, open</h1><Row open /></main> },
    choices: {
      play: [{ press: 'Enter', expect: 'open=Sort by' }, { press: 'ArrowDown', expect: 'focus=Size of the audience' }, { press: 'Enter', expect: 'focus=View' }, { press: 'Enter', expect: 'open=Sort by' }, { press: 'End', expect: 'focus=The rates of the last twelve months' }, { press: 'Escape', expect: 'focus=View' }],
      render: () => <View />,
    },
  },
})

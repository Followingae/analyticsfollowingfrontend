'use client'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import {
  ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuItemIndicator, ContextMenuLabel, ContextMenuSeparator, ContextMenuSub, ContextMenuSubContent,
  ContextMenuSubTrigger, ContextMenuTrigger,
} from './context-menu'

const ROW = 'flex min-h-row w-full max-w-(--fp-w-sheet-s) items-center justify-between gap-s4 rounded-control border border-line bg-surface px-inset-row text-body text-ink'
const KEY = 'ms-auto inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-line-strong px-s1 text-caption text-ink-2'
const END = 'ms-auto inline-flex text-ink-2'
const LISTS = ['Summer Launch shortlist', 'Autumn range', 'Brand Co, always on']

function Booking({ disabled = false, many = false }: { disabled?: boolean; many?: boolean }) {
  const name = many ? '12 selected' : 'Lina Aziz'
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={disabled}>
        <div role="group" tabIndex={0} aria-label={`${name}, Summer Launch`} className={ROW}><span>{name}</span><span className="text-small text-ink-2">{disabled ? 'No menu of its own' : 'Right click, or Shift and F10'}</span></div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>{name}</ContextMenuLabel>
          <ContextMenuItem><Glyph icon="copy" />Copy link<kbd className={KEY}>C</kbd></ContextMenuItem>
          <ContextMenuItem><Glyph icon="externalLink" />Open in a new tab</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger><Glyph icon="plus" />Add to a list<span className={END}><Glyph icon="chevronRight" /></span></ContextMenuSubTrigger>
            <ContextMenuSubContent>{LISTS.map((l) => <ContextMenuItem key={l}>{l}</ContextMenuItem>)}</ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuCheckboxItem checked><ContextMenuItemIndicator><Glyph icon="check" weight="bold" /></ContextMenuItemIndicator>Pinned to the top</ContextMenuCheckboxItem>
          {/* Blocked for now: it keeps the focus, so the reason under it is read, and a press does nothing. */}
          <ContextMenuItem aria-disabled onSelect={(e: Event) => e.preventDefault()}><Glyph icon="send" /><span className="flex flex-col"><span>Send brief</span><span className="text-caption">Add the visit times first</span></span></ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem kind="destructive"><Glyph icon="trash2" />{many ? 'Remove 12 from the proposal' : 'Remove from the proposal'}</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default defineStories({
  id: 'primitives/context-menu', layer: 'primitives', covers: [],
  do: ['Hold the same rows as the menu of the row itself: a finger and a person who never right clicks find them there.', 'Say in the first line what it acts on when several rows are selected.'],
  dont: ['Never the only way to an action.', 'Never on an area that cannot take the focus: the keyboard opens it too.'],
  stories: {
    default: {
      play: [{ press: 'Shift+F10', expect: 'open=Copy link' }, { press: 'ArrowDown', expect: 'focus=Open in a new tab' }, { press: 'ArrowDown', expect: 'focus=Add to a list' }, { press: 'ArrowRight', expect: 'focus=Summer Launch shortlist' }, { press: 'ArrowLeft', expect: 'focus=Add to a list' }, { press: 'End', expect: 'focus=Remove from the proposal' }, { press: 'Escape', expect: 'focus=Lina Aziz, Summer Launch' }],
      render: () => <Booking />,
    },
    disabled: { render: () => <Booking disabled /> },
    selection: { play: [{ press: 'Shift+F10', expect: 'open=Remove 12 from the proposal' }, { press: 'Escape', expect: 'focus=12 selected, Summer Launch' }], render: () => <Booking many /> },
  },
})

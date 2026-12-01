'use client'
import { Command as Cmdk, useCommandState } from 'cmdk'
import { cn } from '@/platform/lib/cn'
import type { CommandEmptyProps, CommandGroupProps, CommandInputProps, CommandItemProps, CommandListProps, CommandLoadingProps, CommandProps, CommandSeparatorProps } from './command.types'

/** The field and its rows. The letter chords of the library are off: Ctrl with n, p, j or k belongs to the browser and to our own keys. */
export function Command({ className, ...props }: CommandProps) {
  return <Cmdk vimBindings={false} className={cn('flex w-full min-w-0 flex-col overflow-hidden text-ink', className)} {...props} />
}
/** The query. It keeps the focus while the arrows walk the rows, so typing never stops. Sixteen pixels under a finger, so a phone does not zoom. */
export function CommandInput({ className, ...props }: CommandInputProps) {
  return <Cmdk.Input className={cn('h-field w-full min-w-0 bg-transparent px-s4 text-body text-ink placeholder:text-ink-3 focus-inset coarse:text-[1rem]', className)} {...props} />
}
/** The rows, in a box that scrolls by itself and never passes its scroll on to the page behind. A list without a row is not drawn, so a listbox never stands empty. */
export function CommandList({ className, ...props }: CommandListProps) {
  return <Cmdk.List className={cn('max-h-[min(22rem,60dvh)] overflow-y-auto overflow-x-hidden overscroll-contain p-s2 scroll-py-s2 [&:not(:has([cmdk-item]))]:hidden', className)} {...props} />
}
/** One line where the rows would be. It stands beside the list, never in it. */
export function CommandEmpty({ className, ...props }: CommandEmptyProps) {
  return <Cmdk.Empty className={cn('px-[1.25rem] py-s4 text-body text-ink-2', className)} {...props} />
}
/** A heading in the caption step over its rows. */
export function CommandGroup({ className, ...props }: CommandGroupProps) {
  return <Cmdk.Group className={cn('[&_[cmdk-group-heading]]:px-s3 [&_[cmdk-group-heading]]:py-s2 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:text-ink-3', className)} {...props} />
}
/** A row of 44 pixels. The highlighted one stands on fill with a bar of two pixels of ink at its start. */
export function CommandItem({ className, ...props }: CommandItemProps) {
  return (
    <Cmdk.Item
      className={cn(
        'relative flex min-h-[44px] cursor-default select-none items-center gap-s3 rounded-control px-s3 text-body text-ink',
        'before:absolute before:inset-y-s2 before:start-0 before:rounded-full before:border-s-2 before:border-transparent data-[selected=true]:bg-fill data-[selected=true]:before:border-ink',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:text-ink-3',
        className,
      )}
      {...props}
    />
  )
}
/** A hairline between groups, from edge to edge of the list. It only looks: a listbox holds rows and groups, so it has no role. Gone while a query is typed. */
export function CommandSeparator({ className, alwaysRender = false, ...props }: CommandSeparatorProps) {
  const idle = useCommandState((state) => state.search === '')
  return alwaysRender || idle ? <div className={cn('-mx-s2 my-s2 border-t border-line', className)} {...props} /> : null
}
/** A place for whatever is drawn while rows are on their way. It stands beside the list, never in it. */
export function CommandLoading({ className, ...props }: CommandLoadingProps) {
  return <Cmdk.Loading className={cn('px-[1.25rem] py-s2', className)} {...props} />
}

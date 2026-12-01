import { ScrollArea as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { ScrollAreaBarProps, ScrollAreaCornerProps, ScrollAreaProps, ScrollAreaViewportProps } from './scroll-area.types'

/** The frame. It clips, and the bars are placed against it. */
export function ScrollArea({ className, ...props }: ScrollAreaProps) {
  return <Radix.Root className={cn('relative overflow-hidden', className)} {...props} />
}
/** What scrolls, with the browser's own scrolling: wheel, touch, keys and momentum are untouched. The ring is turned inwards because the frame clips. */
export function ScrollAreaViewport({ className, ...props }: ScrollAreaViewportProps) {
  return <Radix.Viewport role="group" tabIndex={0} className={cn('size-full rounded-[inherit] focus-inset', className)} {...props} />
}
/** A bar of ten pixels with a round thumb in the strong line colour. It can be dragged, and a press on its track jumps there. */
export function ScrollAreaBar({ className, orientation = 'vertical', ...props }: ScrollAreaBarProps) {
  return (
    <Radix.Scrollbar orientation={orientation} className={cn('flex touch-none select-none p-[2px]', orientation === 'vertical' ? 'h-full w-[10px]' : 'h-[10px] flex-col', className)} {...props}>
      <Radix.Thumb className="relative flex-1 rounded-full bg-line-strong forced-colors:bg-[CanvasText]" />
    </Radix.Scrollbar>
  )
}
/** Fills the corner between a bar down and a bar across. */
export function ScrollAreaCorner(props: ScrollAreaCornerProps) { return <Radix.Corner {...props} /> }

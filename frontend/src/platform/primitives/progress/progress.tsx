'use client'
import { createContext, useContext } from 'react'
import { Progress as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import { fillOf, shareOf } from './progress.pure'
import type { ProgressIndicatorProps, ProgressProps } from './progress.types'

/** What is drawn where nobody can count: a still segment of three tenths at the start. */
const UNCOUNTED = 0.3
const Share = createContext<number | null>(null)
/** The track: four pixels, round, in the line colour. It is a progressbar with its value, its whole and its name.
 *  A value nobody can count reaches the bar as null, so it never claims a share. */
export function Progress({ className, value, max = 100, children, ...props }: ProgressProps) {
  const share = shareOf(value, max)
  return (
    <Radix.Root value={share === null ? null : share * max} max={max} className={cn('relative h-[4px] w-full overflow-hidden rounded-full bg-line forced-colors:h-[6px] forced-colors:border forced-colors:border-[CanvasText]', className)} {...props}>
      <Share.Provider value={share}>{children}</Share.Provider>
    </Radix.Root>
  )
}
/** The fill, in ink. It moves by a transform over the base duration, never by its width. */
export function ProgressIndicator({ className, ...props }: ProgressIndicatorProps) {
  const share = useContext(Share)
  return (
    <Radix.Indicator
      style={{ '--progress': fillOf(share ?? UNCOUNTED) }}
      className={cn('block h-full w-full rounded-full bg-ink [translate:calc(var(--progress)-100%)_0] transition-[translate,background-color] dur-base ease-standard forced-colors:bg-[Highlight]', className)}
      {...props}
    />
  )
}

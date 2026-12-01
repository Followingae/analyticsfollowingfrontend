import { Separator as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { SeparatorProps } from './separator.types'

/** A rule of one pixel in the line colour, across or down. It is a border, so it is still there when the system forces its colours. */
export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }: SeparatorProps) {
  return <Radix.Root orientation={orientation} decorative={decorative} className={cn('shrink-0 border-line', orientation === 'vertical' ? 'self-stretch border-s' : 'w-full border-t', className)} {...props} />
}

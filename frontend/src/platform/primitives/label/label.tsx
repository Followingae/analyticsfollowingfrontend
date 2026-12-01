'use client'
import { Label as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { LabelProps } from './label.types'

/** After a control that carries `peer` it reads quieter while that control is disabled. */
export function Label({ className, ...props }: LabelProps) {
  return <Radix.Root {...props} className={cn('text-label text-ink peer-disabled:cursor-not-allowed peer-disabled:text-ink-3 peer-data-[disabled]:cursor-not-allowed peer-data-[disabled]:text-ink-3', className)} />
}

'use client'
import { cva } from 'class-variance-authority'
import { RadioGroup as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { RadioGroupCardProps, RadioGroupCheckProps, RadioGroupIndicatorProps, RadioGroupItemProps, RadioGroupProps } from './radio-group.types'

const group = cva('flex', { variants: { kind: { list: 'flex-col gap-s3', inline: 'flex-wrap gap-x-s5 gap-y-s3', cards: 'flex-wrap gap-s3' } }, defaultVariants: { kind: 'list' } })

export function RadioGroup({ kind, className, ...props }: RadioGroupProps) {
  return <Radix.Root {...props} className={cn(group({ kind }), className)} />
}
export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <Radix.Item
      {...props}
      className={cn(
        'group/radio peer hit-area inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong bg-surface transition-colors dur-fast ease-standard [--hit:-3px] coarse:[--hit:-13px]',
        'enabled:data-[state=unchecked]:hover:border-ink enabled:data-[state=checked]:border-(--fp-lime-edge) enabled:data-[state=checked]:bg-lime in-aria-invalid:enabled:data-[state=unchecked]:border-tone-bad-ink',
        'disabled:cursor-not-allowed disabled:bg-fill',
        className,
      )}
    />
  )
}
export function RadioGroupIndicator({ className, ...props }: RadioGroupIndicatorProps) {
  return <Radix.Indicator {...props} className={cn('block size-[6px] animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)] rounded-full bg-on-lime group-disabled/radio:bg-ink-3 forced-colors:bg-[ButtonText]', className)} />
}
export function RadioGroupCard({ className, ...props }: RadioGroupCardProps) {
  return (
    <Radix.Item
      {...props}
      className={cn(
        'group/radio relative flex min-w-0 flex-1 basis-[10.5rem] flex-col items-start gap-s2 rounded-card border border-line bg-surface p-s4 text-start text-body text-ink transition-colors dur-fast ease-standard enabled:state-layer',
        'enabled:data-[state=checked]:border-ink enabled:data-[state=checked]:inset-ring-1 enabled:data-[state=checked]:inset-ring-ink',
        'disabled:cursor-not-allowed disabled:bg-fill disabled:text-ink-3 forced-colors:data-[state=checked]:border-[Highlight]',
        className,
      )}
    />
  )
}
export function RadioGroupCheck({ className, ...props }: RadioGroupCheckProps) {
  return (
    <Radix.Indicator
      {...props}
      className={cn(
        'absolute end-s2 top-s2 flex size-[20px] animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)] items-center justify-center rounded-full bg-lime text-on-lime inset-ring-[1.5px] inset-ring-(--fp-lime-edge)',
        'group-disabled/radio:bg-fill group-disabled/radio:text-ink-3 group-disabled/radio:inset-ring-line-strong',
        className,
      )}
    />
  )
}

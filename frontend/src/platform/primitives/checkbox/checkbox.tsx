'use client'
import { cva } from 'class-variance-authority'
import { Checkbox as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { CheckboxIndicatorProps, CheckboxProps } from './checkbox.types'

const box = cva(
  [
    'peer hit-area inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] border-line-strong bg-surface text-on-lime transition-colors dur-fast ease-standard',
    'enabled:data-[state=unchecked]:hover:border-ink enabled:data-[state=checked]:border-(--fp-lime-edge) enabled:data-[state=checked]:bg-lime enabled:data-[state=indeterminate]:border-(--fp-lime-edge) enabled:data-[state=indeterminate]:bg-lime',
    'enabled:aria-invalid:data-[state=unchecked]:border-tone-bad-ink disabled:cursor-not-allowed disabled:bg-fill disabled:text-ink-3',
  ],
  { variants: { kind: { box: '[--hit:-3px] coarse:[--hit:-13px]', row: '[--hit:-11px] coarse:[--hit:-13px]' } }, defaultVariants: { kind: 'box' } },
)

export function Checkbox({ kind, className, ...props }: CheckboxProps) {
  return <Radix.Root {...props} className={cn(box({ kind }), className)} />
}
export function CheckboxIndicator({ className, ...props }: CheckboxIndicatorProps) {
  return (
    <Radix.Indicator
      {...props}
      className={cn(
        'flex animate-[fp-fade_var(--fp-d-fast)_var(--fp-ease-standard)] items-center justify-center text-current',
        'before:hidden before:h-[2px] before:w-[10px] before:rounded-full before:bg-current data-[state=indeterminate]:before:block data-[state=indeterminate]:*:hidden',
        className,
      )}
    />
  )
}

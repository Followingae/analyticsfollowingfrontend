'use client'
import { cva } from 'class-variance-authority'
import { ToggleGroup as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { ToggleGroupItemProps, ToggleGroupProps } from './toggle-group.types'

const track = cva('group/toggle inline-flex w-fit max-w-full shrink-0 items-center gap-[2px] rounded-full bg-fill p-[2px] data-[disabled]:cursor-not-allowed', {
  variants: { size: { md: 'h-[32px]', sm: 'h-[28px]' } }, defaultVariants: { size: 'md' },
})
const item = cva(
  [
    'hit-area inline-flex h-full min-w-0 items-center justify-center gap-s1 rounded-full text-label whitespace-nowrap text-ink-2 transition-colors dur-fast ease-standard [--hit:-2px_0px] coarse:[--hit:-8px_0px]',
    'enabled:hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1 disabled:cursor-not-allowed disabled:opacity-50 disabled:data-[state=on]:shadow-none',
    'forced-colors:data-[state=on]:bg-[Highlight] forced-colors:data-[state=on]:text-[HighlightText]',
  ],
  { variants: { kind: { text: 'px-s3 group-data-[size=sm]/toggle:px-s2', icon: 'aspect-square' } }, defaultVariants: { kind: 'text' } },
)

export function ToggleGroup({ size = 'md', className, ...props }: ToggleGroupProps) {
  return <Radix.Root data-size={size} role={props.type === 'single' ? 'radiogroup' : 'toolbar'} {...props} className={cn(track({ size }), className)} />
}
export function ToggleGroupItem({ kind, className, ...props }: ToggleGroupItemProps) {
  return <Radix.Item {...props} className={cn(item({ kind }), className)} />
}

'use client'
import { cva } from 'class-variance-authority'
import { Select as Radix } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type {
  SelectContentProps, SelectGroupProps, SelectIconProps, SelectItemIndicatorProps, SelectItemProps, SelectItemTextProps, SelectLabelProps, SelectProps, SelectSeparatorProps, SelectTriggerProps, SelectValueProps,
} from './select.types'

const trigger = cva(
  'inline-flex min-w-0 items-center justify-between gap-s2 text-start text-body text-ink transition-colors dur-fast ease-standard data-[placeholder]:text-ink-3 disabled:cursor-not-allowed disabled:text-ink-3',
  {
    variants: {
      kind: {
        field: 'w-full rounded-control border border-line-strong bg-surface px-s3 enabled:hover:border-ink enabled:data-[state=open]:border-ink enabled:aria-invalid:border-tone-bad-ink disabled:bg-fill',
        inline: 'rounded-control enabled:state-layer',
      },
      size: { md: 'h-field', sm: 'h-field-sm' },
    },
    defaultVariants: { kind: 'field', size: 'md' },
  },
)

export function Select(props: SelectProps) { return <Radix.Root {...props} /> }
export function SelectTrigger({ kind, size, className, ...props }: SelectTriggerProps) {
  return <Radix.Trigger {...props} className={cn(trigger({ kind, size }), className)} />
}
export function SelectValue({ className, ...props }: SelectValueProps) {
  return <Radix.Value {...props} className={cn('min-w-0 truncate', className)} />
}
export function SelectIcon({ className, ...props }: SelectIconProps) {
  return <Radix.Icon {...props} className={cn('inline-flex shrink-0 text-ink-3', className)} />
}
export function SelectContent({ className, children, position = 'popper', sideOffset = 4, ...props }: SelectContentProps) {
  const target = usePortalTarget()
  return (
    <Radix.Portal container={target}>
      <Radix.Content
        data-fp-sheet=""
        position={position}
        sideOffset={sideOffset}
        {...props}
        className={cn(
          'z-popover max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-card border border-line bg-overlay text-ink shadow-e2 [--fp-ground:var(--fp-overlay)]',
          'data-[state=open]:animate-[fp-pop_var(--fp-d-fast)_var(--fp-ease-standard)] max-md:max-h-[70dvh] max-md:w-full max-md:rounded-b-none max-md:rounded-t-sheet max-md:pb-[env(safe-area-inset-bottom)] max-md:data-[state=open]:animate-[fp-sheet-up_var(--fp-d-base)_var(--fp-ease-emphasis)] max-md:data-[state=closed]:animate-[fp-sheet-up-out_var(--fp-d-base)_var(--fp-ease-standard)_forwards]',
          className,
        )}
      >
        <Radix.Viewport className="w-full p-s1 max-md:p-s2">{children}</Radix.Viewport>
      </Radix.Content>
    </Radix.Portal>
  )
}
export function SelectItem({ className, ...props }: SelectItemProps) {
  return (
    <Radix.Item
      {...props}
      className={cn(
        'relative flex h-[36px] cursor-default items-center gap-s2 rounded-[max(calc(var(--fp-r-card)-var(--fp-s1)),4px)] px-s2 text-body text-ink select-none focus-inset focus-visible:[box-shadow:none] coarse:h-[44px]',
        'before:absolute before:inset-y-[8px] before:start-0 before:hidden before:w-[2px] before:rounded-full before:bg-ink data-[highlighted]:bg-fill data-[highlighted]:not-focus-visible:before:block data-[disabled]:text-ink-3 forced-colors:before:bg-[Highlight]',
        className,
      )}
    />
  )
}
export function SelectItemText({ className, ...props }: SelectItemTextProps) {
  return <Radix.ItemText {...props} className={cn('min-w-0 grow truncate', className)} />
}
export function SelectItemIndicator({ className, ...props }: SelectItemIndicatorProps) {
  return <Radix.ItemIndicator {...props} className={cn('ms-auto inline-flex shrink-0 text-ink', className)} />
}
export function SelectGroup(props: SelectGroupProps) { return <Radix.Group {...props} /> }
export function SelectLabel({ className, ...props }: SelectLabelProps) {
  return <Radix.Label {...props} className={cn('flex h-[28px] items-center px-s2 text-caption text-ink-3', className)} />
}
export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <Radix.Separator {...props} className={cn('-mx-s1 my-s1 h-px bg-line max-md:-mx-s2', className)} />
}

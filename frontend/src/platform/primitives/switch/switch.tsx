'use client'
import { cva } from 'class-variance-authority'
import { Switch as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { SwitchProps, SwitchThumbProps } from './switch.types'

const track = cva(
  [
    'group/switch peer hit-area inline-flex shrink-0 items-center rounded-full bg-line-strong transition-colors dur-fast ease-standard',
    'enabled:data-[state=checked]:bg-lime enabled:data-[state=checked]:inset-ring-[1.5px] enabled:data-[state=checked]:inset-ring-(--fp-lime-edge)',
    'disabled:cursor-not-allowed disabled:bg-fill disabled:inset-ring-1 disabled:inset-ring-line-strong',
    'forced-colors:border forced-colors:border-[ButtonText] forced-colors:data-[state=checked]:bg-[Highlight]',
  ],
  { variants: { size: { md: 'h-[20px] w-[36px] [--hit:-2px_0px] coarse:[--hit:-12px_-4px]', sm: 'h-[16px] w-[28px] [--hit:-4px_0px] coarse:[--hit:-14px_-8px]' } }, defaultVariants: { size: 'md' } },
)

export function Switch({ size = 'md', className, ...props }: SwitchProps) {
  return <Radix.Root data-size={size} {...props} className={cn(track({ size }), className)} />
}
export function SwitchThumb({ className, ...props }: SwitchThumbProps) {
  return (
    <Radix.Thumb
      {...props}
      className={cn(
        'pointer-events-none block size-[16px] translate-x-[2px] rounded-full bg-(--fp-thumb) shadow-e1 inset-ring-1 inset-ring-on-lime/60 transition-transform dur-fast ease-standard data-[state=checked]:translate-x-[18px]',
        'group-data-[size=sm]/switch:size-[12px] group-data-[size=sm]/switch:data-[state=checked]:translate-x-[14px]',
        'group-disabled/switch:bg-line-strong group-disabled/switch:shadow-none group-disabled/switch:inset-ring-0 forced-colors:bg-[ButtonText]',
        className,
      )}
    />
  )
}

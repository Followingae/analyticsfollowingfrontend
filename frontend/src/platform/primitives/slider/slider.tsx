'use client'
import { Slider as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { SliderProps, SliderRangeProps, SliderThumbProps, SliderTrackProps } from './slider.types'

export function Slider({ className, ...props }: SliderProps) {
  return (
    <Radix.Root
      {...props}
      className={cn(
        'relative flex touch-none items-center select-none data-[disabled]:cursor-not-allowed',
        'data-[orientation=horizontal]:h-[18px] data-[orientation=horizontal]:w-full coarse:data-[orientation=horizontal]:h-[44px]',
        'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[18px] data-[orientation=vertical]:flex-col coarse:data-[orientation=vertical]:w-[44px]',
        className,
      )}
    />
  )
}
export function SliderTrack({ className, ...props }: SliderTrackProps) {
  return (
    <Radix.Track
      {...props}
      className={cn('relative grow overflow-hidden rounded-full bg-line data-[orientation=horizontal]:h-[4px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[4px] forced-colors:bg-[GrayText]', className)}
    />
  )
}
export function SliderRange({ className, ...props }: SliderRangeProps) {
  return <Radix.Range {...props} className={cn('absolute bg-ink data-[disabled]:bg-line-strong data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full forced-colors:bg-[Highlight]', className)} />
}
export function SliderThumb({ className, ...props }: SliderThumbProps) {
  return (
    <Radix.Thumb
      {...props}
      className={cn(
        'hit-area block size-[18px] rounded-full border border-line-strong bg-(--fp-thumb) shadow-e1 transition-transform dur-fast ease-standard [--hit:-3px] coarse:[--hit:-13px]',
        'active:scale-[1.11] data-[disabled]:bg-fill data-[disabled]:shadow-none data-[disabled]:active:scale-100 forced-colors:bg-[ButtonText]',
        className,
      )}
    />
  )
}

'use client'
import { Tabs as Radix } from 'radix-ui'
import { cn } from '@/platform/lib/cn'
import type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps } from './tabs.types'

export function Tabs({ className, ...props }: TabsProps) {
  return <Radix.Root {...props} className={cn('flex min-w-0 flex-col', className)} />
}
export function TabsList({ size = 'panel', className, ...props }: TabsListProps) {
  return <Radix.List data-size={size} {...props} className={cn('group/tabs flex min-w-0 gap-[20px] border-b border-line', className)} />
}
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <Radix.Trigger
      {...props}
      className={cn(
        'relative inline-flex h-[36px] shrink-0 items-center gap-s2 rounded-[4px] text-label whitespace-nowrap text-ink-3 transition-colors dur-fast ease-standard group-data-[size=page]/tabs:h-[44px] coarse:h-[44px]',
        'after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-ink after:opacity-0 after:transition-opacity after:dur-fast after:ease-standard',
        'enabled:hover:text-ink data-[state=active]:text-ink data-[state=active]:after:opacity-100 disabled:cursor-not-allowed disabled:opacity-50 forced-colors:after:bg-[Highlight]',
        className,
      )}
    />
  )
}
export function TabsContent({ className, ...props }: TabsContentProps) {
  return <Radix.Content {...props} className={cn('min-w-0 grow rounded-control', className)} />
}

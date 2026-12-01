'use client'
import { Portal } from 'radix-ui'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import type { ToastItemProps, ToastRegionProps } from './toast-region.types'

/* Our own list of receipts: a box at the bottom of the start edge, at the top on a phone, with one named, polite live region in it, so a new receipt
   is said once and the others are not said again. It stands in the place of the scope even when it is empty, because a live region that arrives
   together with its first words is not read. How many receipts there are, their order and their time belong to whoever fills it.
   Composed as ToastRegion > ToastItem. */
const REGION = 'pointer-events-none fixed bottom-0 start-0 z-toast w-full max-w-[calc(var(--fp-w-toast)+var(--fp-s5)+var(--fp-s5))] p-s5 max-md:top-0 max-md:bottom-auto max-md:max-w-none max-md:p-s3 max-md:pt-[max(var(--fp-s3),env(safe-area-inset-top))]'
const ITEM = [
  'pointer-events-auto relative flex min-h-14 w-full items-center gap-s3 overflow-hidden rounded-card bg-overlay px-s4 py-s2 text-body text-ink shadow-e2 [--fp-ground:var(--fp-overlay)]',
  'data-[state=open]:animate-[fp-enter_var(--fp-d-base)_var(--fp-ease-emphasis)] data-[state=closed]:animate-[fp-exit_var(--fp-d-fast)_var(--fp-ease-standard)_forwards]',
].join(' ')

export function ToastRegion({ label, onPause, onResume, className, children, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props }: ToastRegionProps) {
  const target = usePortalTarget()
  return (
    <Portal.Root asChild container={target}>
      <div
        // The box only hears that the pointer or the focus is somewhere on a receipt. It is nothing a person presses, and says so.
        role="presentation" {...props} className={cn(REGION, className)}
        onPointerEnter={(e) => { onPointerEnter?.(e); onPause?.() }}
        // Leaving with the pointer does not start the count while the focus is still on a receipt, and the other way round.
        onPointerLeave={(e) => { onPointerLeave?.(e); if (!e.currentTarget.contains(document.activeElement)) onResume?.() }}
        onFocus={(e) => { onFocus?.(e); if (!e.currentTarget.contains(e.relatedTarget)) onPause?.() }}
        onBlur={(e) => { onBlur?.(e); if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) onResume?.() }}
      >
        <div role="status" aria-label={label} aria-live="polite" aria-atomic="false" className="flex flex-col gap-s2">{children}</div>
      </div>
    </Portal.Root>
  )
}
export function ToastItem({ state = 'open', onExited, className, onAnimationEnd, ...props }: ToastItemProps) {
  return <div {...props} data-state={state} className={cn(ITEM, className)} onAnimationEnd={(e) => { onAnimationEnd?.(e); if (state === 'closed' && e.target === e.currentTarget) onExited?.() }} />
}

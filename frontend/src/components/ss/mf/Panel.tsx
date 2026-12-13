'use client'
/**
 * Drop-in for the shadcn Sheet inside the modules: never a right-side drawer.
 * Opens where the page has a panel slot (#ss-panel, full width under the bento); otherwise
 * as a centred card that springs up from the middle of the screen.
 * Same names as '@/components/ui/sheet' so a module switches by changing one import.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'

const Ctx = React.createContext<{ open: boolean; close: () => void }>({ open: false, close: () => {} })

export function Sheet({ open, onOpenChange, children }: { open?: boolean; onOpenChange?: (o: boolean) => void; children: React.ReactNode }) {
  return <Ctx.Provider value={{ open: !!open, close: () => onOpenChange?.(false) }}>{children}</Ctx.Provider>
}

export function SheetContent({ className, children }: { side?: string; className?: string; children: React.ReactNode }) {
  const { open, close } = React.useContext(Ctx)
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  React.useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, close])
  if (!mounted) return null
  const slot = document.getElementById('ss-panel')
  const clean = (className || '').replace(/sm:max-w-\[[^\]]+\]|\[&>button\]:hidden|w-full|max-h-\[[^\]]+\]/g, '')
  if (slot) {
    return createPortal(
      <AnimatePresence>{open && (
        <motion.section initial={{ opacity: 0, y: 12, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          className={cn('ss relative mt-4 overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--bg)]', clean)}>
          <Close />{children}
        </motion.section>)}
      </AnimatePresence>, slot)
  }
  return createPortal(
    <AnimatePresence>{open && (
      <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={close} />
        <motion.section role="dialog" aria-modal="true"
          initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className={cn('ss relative flex max-h-[86vh] w-full max-w-[720px] flex-col overflow-y-auto rounded-[28px] border border-[var(--line)] bg-[var(--bg)] shadow-[0_40px_120px_-40px_rgba(0,0,0,.5)] [scrollbar-width:none]', clean)}>
          <Close />{children}
        </motion.section>
      </motion.div>)}
    </AnimatePresence>, document.body)
}

function Close() {
  const { close } = React.useContext(Ctx)
  return (
    <button type="button" onClick={close} aria-label="Close"
      className="absolute right-4 top-4 z-20 grid size-9 place-items-center rounded-full text-[var(--ink2)] transition hover:rotate-90 hover:bg-[var(--stage)]">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  )
}

export const SheetHeader = ({ className, children }: { className?: string; children: React.ReactNode }) => <div className={cn('grid gap-1', className)}>{children}</div>
export const SheetTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => <h3 className={cn('m-0', className)}>{children}</h3>
export const SheetDescription = ({ className, children }: { className?: string; children: React.ReactNode }) => <p className={cn('m-0', className)}>{children}</p>

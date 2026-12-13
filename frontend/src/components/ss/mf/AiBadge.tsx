'use client'
/** "AI insight": our findings plus our AI's read. A small pill inside a MetalForge aurora border. */
import * as React from 'react'
import { AuroraBorder } from './Shaders'
import { cn } from '@/lib/utils'

export function AiBadge({ label = 'AI insight', className }: { label?: string; className?: string }) {
  return (
    <AuroraBorder radius={999} className={cn('w-fit', className)}>
      <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[var(--bg)] px-3 text-[11px] font-bold tracking-[.02em] text-[var(--ink)]">
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" className="animate-[spin_6s_linear_infinite]">
          <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" fill="url(#aig)" />
          <defs><linearGradient id="aig" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#c6ec3a" /><stop offset="1" stopColor="#7c5cd6" /></linearGradient></defs>
        </svg>
        {label}
      </span>
    </AuroraBorder>
  )
}

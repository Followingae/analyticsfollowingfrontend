'use client'

import { ArrowRight, BarChart3, Loader2, Megaphone, Smartphone } from 'lucide-react'
import type { StartNeed } from '@/services/ssApi'
import { cn } from '@/lib/utils'

const ROWS = [
  { key: 'campaign', icon: Megaphone, title: 'Run a campaign for me', line: 'Our team handles it. Reply within 1 working day.' },
  { key: 'self', icon: BarChart3, title: "I'll do it myself", line: 'Starts with a report on your Instagram.' },
  { key: 'creator', icon: Smartphone, title: "I'm a creator", line: 'Paid work from brands, in the creator app.' },
] as const

export function Need({ busy, onPick }: { busy?: StartNeed | null; onPick: (n: StartNeed) => void }) {
  return (
    <div className="mt-9 grid gap-3">
      {ROWS.map(({ key, icon: I, title, line }) => (
        <button key={key} type="button" disabled={!!busy} onClick={() => onPick(key)}
          className={cn('group flex items-center gap-5 rounded-[26px] border border-[var(--line)] p-5 text-left transition-colors duration-200 hover:border-[#111] hover:bg-[#d7f25c] hover:text-[#111] focus-visible:border-[#111] focus-visible:bg-[#d7f25c] focus-visible:text-[#111] focus-visible:outline-none', key === 'creator' && 'border-transparent')}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--stage)] transition-colors group-hover:bg-[#111] group-hover:text-[#d7f25c] group-focus-visible:bg-[#111] group-focus-visible:text-[#d7f25c]"><I className="size-5" strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1"><b className="disp block text-[21px] font-bold tracking-[-.025em]">{title}</b><span className="block text-[15px] opacity-65">{line}</span></span>
          {busy === key ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.8} />}
        </button>))}
    </div>
  )
}

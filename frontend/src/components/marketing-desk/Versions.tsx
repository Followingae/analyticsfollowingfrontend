'use client'

import { cn } from '@/lib/utils'

export const INDUSTRY: Record<string, string> = {
  food: 'Restaurants and cafes', grocery: 'Food and drink shops', beauty: 'Salons and beauty', fashion: 'Fashion and jewellery',
  stay: 'Hotels and attractions', health: 'Clinics and fitness', home: 'Homes and property', other: 'Everything else',
}

/** See the email the way each industry gets it. Only industries with their own version are listed. */
export function Versions({ has, on, pick }: { has: string[]; on: string; pick: (k: string) => void }) {
  if (!has.length) return null
  return (
    <div role="group" aria-label="See what each industry gets" className="flex flex-wrap gap-1.5">
      {['', ...Object.keys(INDUSTRY).filter((k) => has.includes(k))].map((k) => (
        <button key={k || 'all'} type="button" aria-pressed={on === k} onClick={() => pick(k)}
          className={cn('h-9 rounded-full px-3.5 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on === k ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70')}>{k ? INDUSTRY[k] : 'Everyone else'}</button>
      ))}
    </div>
  )
}

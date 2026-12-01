'use client'
import type { ReactNode } from 'react'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { Quiet, Tile, TileSkeleton } from '@/components/merchant/bits'
import { MerchantShell } from '@/components/merchant/MerchantShell'
import { useMerchantHome } from '@/hooks/useMerchantHome'

/** Today's merchant shell, given what the pages under /merchant give it. Which of the two frames stands is the role the server said. */
export function MerchantFrame({ children }: { children: ReactNode }) {
  const { loading, data } = useMerchantHome()
  if (loading) return <MerchantShell name=" " subtitle=" "><div aria-busy="true" className="grid gap-4"><TileSkeleton /><TileSkeleton /></div></MerchantShell>
  if (data === null) return <MerchantShell name=" " subtitle=" "><Tile><Quiet>We could not load your account just now. Reload in a moment.</Quiet></Tile></MerchantShell>
  const over = data.trial.status === 'complete'
  return (
    <MerchantShell name={data.merchant.name} logoUrl={data.merchant.logo_url} subtitle={over ? 'Trial complete' : 'Free trial'} lockedHeading={over ? 'Open up' : 'After your trial'} className="lg:overflow-y-auto">
      {children}
    </MerchantShell>
  )
}
/** Today's client shell: its sidebar, its header, its bell and its palette. */
export function BrandFrame({ children }: { children: ReactNode }) { return <BrandUserInterface>{children}</BrandUserInterface> }

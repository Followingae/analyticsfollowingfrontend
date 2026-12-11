'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { CompetitorDeep } from '@/components/ss/modules/competitors/CompetitorDeep'

/** /competitors/[handle]: one rival in full. */
export default function Page() {
  const { handle } = useParams<{ handle: string }>()
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><CompetitorDeep handle={decodeURIComponent(handle)} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

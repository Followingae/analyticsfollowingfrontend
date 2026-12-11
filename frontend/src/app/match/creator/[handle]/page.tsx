'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { CreatorDeep } from '@/components/ss/modules/match/CreatorDeep'

/** /match/creator/[handle]: one creator in full. */
export default function Page() {
  const { handle } = useParams<{ handle: string }>()
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><CreatorDeep handle={decodeURIComponent(handle)} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

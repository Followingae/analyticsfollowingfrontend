'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { BriefDeep } from '@/components/ss/modules/briefs/BriefDeep'

/** /briefs/[id]: one brief in full. */
export default function Page() {
  const { id } = useParams<{ id: string }>()
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><BriefDeep id={decodeURIComponent(id)} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

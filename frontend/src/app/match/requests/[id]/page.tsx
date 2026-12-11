'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { RequestDetail } from '@/components/ss/selection/Requests'

/** /match/requests/[id]: one pricing request, its quote at sell prices, accept or decline. */
export default function Page() {
  const { id } = useParams<{ id: string }>()
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><RequestDetail id={id} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

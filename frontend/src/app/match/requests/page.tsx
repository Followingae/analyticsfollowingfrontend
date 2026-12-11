'use client'

import { Suspense } from 'react'

import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { RequestsList } from '@/components/ss/selection/Requests'

/** /match/requests: every pricing request and where it is. */
export default function Page() {

  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><RequestsList /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

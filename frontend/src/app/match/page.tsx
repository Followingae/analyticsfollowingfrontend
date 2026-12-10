'use client'

import { Suspense } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { MatchModule } from '@/components/ss/modules/MatchModule'

/** /match: a self-serve intelligence module (spec: FollowingPlatform/spec/selfserve/BUILD_SPEC.md). */
export default function Page() {
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><MatchModule /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

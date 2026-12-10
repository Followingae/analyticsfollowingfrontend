'use client'

import { Suspense } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { PlannerModule } from '@/components/ss/modules/PlannerModule'

/** /planner: a self-serve intelligence module (spec: FollowingPlatform/spec/selfserve/BUILD_SPEC.md). */
export default function Page() {
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><PlannerModule /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

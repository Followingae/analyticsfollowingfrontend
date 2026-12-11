'use client'

import { Suspense } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { PlannerNew } from '@/components/ss/modules/planner/PlannerNew'

/** /planner/new: set up a plan, then watch it being drafted. */
export default function Page() {
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><PlannerNew /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

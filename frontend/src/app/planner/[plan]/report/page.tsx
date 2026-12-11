'use client'

import { Suspense, use } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { PlanReport } from '@/components/ss/modules/planner/PlanReport'

/** /planner/[plan]/report: how the posted posts did against their forecast. */
export default function Page({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = use(params)
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><PlanReport planId={plan} /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

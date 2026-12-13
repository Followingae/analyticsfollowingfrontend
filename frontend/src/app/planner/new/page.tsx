'use client'

import { Suspense } from 'react'
import { AuthGuard } from '@/components/AuthGuard'
import { BrandUserInterface } from '@/components/brand/BrandUserInterface'
import { SsPage } from '@/components/ss/ui'
import { CalendarNew } from '@/components/ss/modules/planner/calendar/CalendarNew'

/** /planner/new: set up a creator calendar, then watch it being drafted. */
export default function Page() {
  return (
    <AuthGuard requireAuth={true}>
      <BrandUserInterface>
        <Suspense>
          <SsPage><CalendarNew /></SsPage>
        </Suspense>
      </BrandUserInterface>
    </AuthGuard>
  )
}

'use client'

/** Public: the first Following screen most buyers load, before any account. */

import { Suspense } from 'react'
import { PriceList } from './PriceList'
import { PublicChrome } from './PublicChrome'

export default function PricingPage() {
  return (
    <PublicChrome>
      <Suspense fallback={null}>
        <PriceList />
      </Suspense>
    </PublicChrome>
  )
}

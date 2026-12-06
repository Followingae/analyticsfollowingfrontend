'use client'

/** Requests became the Log. Old links land there. */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function RequestsMoved() {
  const router = useRouter()
  useEffect(() => { router.replace('/work/log') }, [router])
  return null
}

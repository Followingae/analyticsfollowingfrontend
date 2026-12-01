'use client'
import { Stub } from '@/platform/core/feedback/stub'
import type { ToastProps, ToastRegionProps } from './toast.types'

export function ToastRegion(_props: ToastRegionProps) { return null }
/* Not built yet: a box with its name, where it will stand, with its parts. Its wave replaces this file. */
export function Toast(_props: ToastProps) {
  return <Stub name="Toast" size="bar" parts={['disc', 'line', 'act', 'close']} />
}

import type { ReactNode } from 'react'
import { BrandRoot } from '@/platform/shell/brand-root'

export default function BrandLayout({ children }: { children: ReactNode }) { return <BrandRoot>{children}</BrandRoot> }

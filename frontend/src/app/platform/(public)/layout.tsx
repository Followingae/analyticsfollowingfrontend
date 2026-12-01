import type { ReactNode } from 'react'
import { PublicRoot } from '@/platform/shell/public-root'

export default function PublicLayout({ children }: { children: ReactNode }) { return <PublicRoot>{children}</PublicRoot> }

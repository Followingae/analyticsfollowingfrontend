import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
type Load = () => Promise<ComponentType<object> | { default: ComponentType<object> }>
export default function dynamic(load: Load, options: { loading?: () => ReactNode } = {}) {
  const Inner = lazy(async () => { const m = await load(); return 'default' in m ? m : { default: m } })
  return function Dynamic(props: object) { return <Suspense fallback={options.loading?.() ?? null}><Inner {...props} /></Suspense> }
}

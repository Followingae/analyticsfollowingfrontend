import { useQuery } from '@tanstack/react-query'
import { ssApi } from '@/services/ssApi'

export const PLANS_URL = '/billing?view=plans'

/** Credits are sold on top of a plan. True only once the server has said this account has none. */
export function useNeedsPlan(): boolean {
  const q = useQuery({ queryKey: ['ss', 'overview'], queryFn: ssApi.overview, staleTime: 30_000, retry: 1 })
  return !!q.data?.needs_plan
}

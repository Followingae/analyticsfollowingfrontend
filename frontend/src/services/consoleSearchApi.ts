/** Command bar search by name. The server scopes each group to what the caller may open. */
import { API_CONFIG } from '@/config/api'
import { fetchWithAuth } from '@/utils/apiInterceptor'

export type SearchHit = { id: string; title: string; sub?: string | null; href: string }
export type SearchGroups = Partial<Record<
  'clients' | 'campaigns' | 'app_campaigns' | 'proposals' | 'creators', SearchHit[]
>>

export async function consoleSearch(q: string, signal?: AbortSignal): Promise<SearchGroups> {
  const res = await fetchWithAuth(
    `${API_CONFIG.BASE_URL}/api/v1/admin/search?q=${encodeURIComponent(q)}`, { signal })
  if (!res.ok) return {}
  const json = await res.json().catch(() => ({}))
  return (json?.data || {}) as SearchGroups
}

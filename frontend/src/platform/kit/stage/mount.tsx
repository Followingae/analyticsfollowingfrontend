import { createRoot } from 'react-dom/client'
import type { Stories } from '@/platform/kit/define'
import { Frame } from './frame'

/** The entry of the test stage (scripts/platform/stage.mjs). The Kit's own route uses kit/stage/route.tsx with the same Frame. */
export function mount(stories: Stories): void {
  const q = new URLSearchParams(window.location.search), host = document.getElementById('stage')
  if (host) createRoot(host).render(<Frame stories={stories} id={q.get('id') ?? ''} q={q} />)
}

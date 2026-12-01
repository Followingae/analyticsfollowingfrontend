import type { IconKey } from '@/platform/icons/map'
export interface ScreenManifest {
  /** Its area and its folder: 'creators.all' is screens/creators/all. */ id: `${string}.${string}`
  /** Its page folder in the area file: 'creators/all'. Every address of that page is this screen. */ page: string
  /** Menu, tab title, breadcrumb, command bar. One name, sentence case. */ name: string; /** Old names, as search words. */ also?: readonly string[]
  /** Its place is the order printed in 11.3, by id. under: the id of the item it hangs under. */
  nav?: { group: 'overview' | 'sell' | 'creators' | 'deliver' | 'finance' | 'company'; icon: IconKey; under?: string; /** A key of the counts answer. */ count?: string }
  /** The letters after g (4.10). */ go?: readonly string[]
  /** Any of these modules of the viewer opens the page; 'everyone' is the whole team, written out because it is a decision. The server decides the rows. */ modules: readonly string[] | 'everyone'
  phone: 'full' | 'cards'
  /** What an old link carried: the address to stand at instead, or null. Run once on mount, before the first read. */ old?: (query: URLSearchParams, hash: string) => string | null
}

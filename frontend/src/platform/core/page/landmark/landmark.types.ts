import type { ReactNode } from 'react'

/** The page's main region, with the id the skip link goes to. One per page, drawn by the template. */
export interface LandmarkProps {
  /** main: the console and a room. region: inside today's brand shell, which already draws a main of its own. */
  as?: 'main' | 'region'
  /** The page's name, for the region form. */
  label?: string
  children: ReactNode
}

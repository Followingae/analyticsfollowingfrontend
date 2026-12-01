'use client'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useEnhancedAuth } from '@/contexts/EnhancedAuthContext'
import { roleHome } from '@/lib/roleHome'
import { isGoogleSignInConfigured, startGoogleSignIn } from '@/lib/supabaseBrowserClient'

export interface Session {
  status: 'loading' | 'in' | 'out'
  userId: string | null
  home: string
  /** The sign-in sheet's own form. The page under it stays mounted. */
  signIn: (email: string, password: string) => Promise<boolean>
  /** Leaves the page for Google and comes back to next. null: not configured here. */
  googleSignIn: ((next: string) => Promise<void>) | null
  /** Ends the session and goes to the login page, which comes back to next. */
  signOut: (next?: string) => void
}
export function useSession(): Session {
  const { user, isLoading, isAuthenticated, login, logout } = useEnhancedAuth()
  return {
    status: isLoading ? 'loading' : isAuthenticated && user ? 'in' : 'out', userId: user?.id ?? null, home: roleHome(user?.role, user?.email, user?.staff_role), signIn: login,
    googleSignIn: isGoogleSignInConfigured() ? (next) => startGoogleSignIn(next) : null,
    // Today's logout goes to /auth/login without an address. The second navigation replaces the first.
    signOut: (next) => { logout(); window.location.assign(next ? `/login?next=${encodeURIComponent(next)}` : '/login') },
  }
}
/** Today a page ends the session 30 minutes after it loads unless something reports activity, and only the dashboard does. A person who reads, a board on a
 *  wall and a tab in the background are activity here: the token's own life is the limit. */
export function useKeepSession(): void {
  const { updateActivity } = useEnhancedAuth(), latest = useRef(updateActivity)
  useLayoutEffect(() => { latest.current = updateActivity })
  useEffect(() => {
    const on = () => latest.current()
    on()
    const timer = window.setInterval(on, 5 * 60_000)
    return () => window.clearInterval(timer)
  }, [])
}

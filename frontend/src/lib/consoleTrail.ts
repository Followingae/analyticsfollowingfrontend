"use client"

/**
 * Where you came from in the console, and what a record is called.
 *
 * Lists remember their last address (filters included), so a breadcrumb or Back lands on
 * the list as you left it. Record pages name themselves, so a crumb reads the thing's
 * name instead of "Details".
 */
import { useCallback, useEffect, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"

const ID_LIKE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+)$/i
const CUR = "trail:cur"
const PREV = "trail:prev"
const LIST = "trail:list:"

const isConsole = (p: string) => p.startsWith("/work/")
const pathOf = (url: string) => url.split("?")[0]

/** The part of a path up to and including its first id: the record it belongs to. */
function recordRoot(path: string): string | null {
  const segs = path.split("/").filter(Boolean)
  const i = segs.findIndex((s) => ID_LIKE.test(decodeURIComponent(s)))
  return i < 0 ? null : "/" + segs.slice(0, i + 1).join("/")
}

function ss(): Storage | null {
  try { return typeof window === "undefined" ? null : window.sessionStorage } catch { return null }
}

/** Called on every console navigation by the header. */
export function rememberPlace(pathname: string, search: string) {
  const s = ss()
  if (!s || !isConsole(pathname)) return
  const url = pathname + (search ? `?${search}` : "")
  const cur = s.getItem(CUR)
  if (cur && pathOf(cur) !== pathname) s.setItem(PREV, cur)
  s.setItem(CUR, url)
  if (!recordRoot(pathname)) s.setItem(LIST + pathname, url)
}

/** A list's address as you last left it, filters kept. */
export function listHref(path: string): string {
  return ss()?.getItem(LIST + pathOf(path)) || path
}

/**
 * Back for a record page: the page you came from when it was somewhere else (a client, a
 * filtered list), otherwise the parent list as you left it. Moving between a record's own
 * tabs never counts as where you came from.
 */
export function useBack(fallback: string) {
  const router = useRouter()
  return useCallback(() => {
    const s = ss()
    const prev = s?.getItem(PREV)
    const here = typeof window === "undefined" ? "" : window.location.pathname
    const root = recordRoot(here)
    if (prev && isConsole(prev) && pathOf(prev) !== here &&
        !(root && (pathOf(prev) === root || pathOf(prev).startsWith(root + "/")))) {
      router.push(prev)
      return
    }
    router.push(listHref(fallback))
  }, [router, fallback])
}

// Record names, shared with the breadcrumb.
const names = new Map<string, string>()
let version = 0
const subs = new Set<() => void>()

export function useCrumbName(id?: string | null, name?: string | null) {
  useEffect(() => {
    if (!id || !name || names.get(id) === name) return
    names.set(id, name)
    version++
    subs.forEach((f) => f())
  }, [id, name])
}

/** The name a record page gave itself, or null. Re-renders when one arrives. */
export function useCrumbNames(): (id: string) => string | null {
  useSyncExternalStore(
    (f) => { subs.add(f); return () => { subs.delete(f) } },
    () => version,
    () => 0,
  )
  return (id: string) => names.get(decodeURIComponent(id)) ?? null
}

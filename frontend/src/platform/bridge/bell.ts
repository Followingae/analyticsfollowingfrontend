'use client'
import { useNotifications } from '@/contexts/NotificationContext'

/** One line of the bell, as today's list holds it. href is where it leads: an address of ours, or nothing. */
export interface BellItem { id: string; type: string; title: string; text: string | null; at: string; read: boolean; href: string | null; about: { type: string; id: string } | null }
export interface Bell { items: readonly BellItem[]; unread: number; loading: boolean; read: (id: string) => void; readAll: () => void; refresh: () => void }
/** The bell's data comes from today's context, which the root layout mounts for every page and which asks by itself every 30 seconds while the tab is seen.
 *  It is only read here, so no page asks for it twice. */
export function useBell(): Bell {
  const { notifications, unreadCounts, loading, markAsRead, markAllAsRead, refresh } = useNotifications()
  return {
    items: notifications.map((n): BellItem => ({
      id: n.id, type: n.notification_type, title: n.title, text: n.message ? n.message : null, at: n.created_at, read: n.is_read, href: n.action_url ? n.action_url : null,
      about: n.reference_type && n.reference_id ? { type: n.reference_type, id: n.reference_id } : null,
    })),
    unread: unreadCounts.total_unread, loading, read: markAsRead, readAll: () => markAllAsRead(), refresh,
  }
}

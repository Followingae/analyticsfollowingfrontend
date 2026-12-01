'use client'
import * as z from 'zod/mini'
import { defineAction, defineLegacy } from '@/platform/data/act'
import { call } from '@/platform/data/http'
import type { SavedView } from '@/platform/data/ports'
import { key } from '@/platform/data/query'
import { PATH } from '@/platform/data/wire.pure'
import { View } from './types'

const touches = () => [key.lookup('views').slice(0, 3)], at = (id: string) => `${PATH.views}/${encodeURIComponent(id)}` as const
/** A person's own small thing: it has no preview, and an id means it is changed and not made. So it is sent by hand. */
export const saveView = defineLegacy<Omit<SavedView, 'id'> & { id?: string }>()({
  verb: 'saveView', touches, receipt: (v) => `View saved: ${v.name}`,
  send: ({ id, name, screen, query, shared, isDefault }, o) => call(View, id ? 'PATCH' : 'POST', id ? at(id) : PATH.views, { body: { name, screen, query, shared, is_default: isDefault }, idem: o.idem }),
})
export const shareView = defineAction<{ id: string }>()({ verb: 'shareView', method: 'PATCH', at: (v) => at(v.id), body: () => ({ shared: true }), answers: View, touches, receipt: (_, r) => (r ? `${r.name} is shared with the team` : 'Shared with the team') })
export const removeView = defineAction<{ id: string }>()({ verb: 'removeView', method: 'DELETE', at: (v) => at(v.id), answers: z.pipe(z.unknown(), z.transform(() => null)), touches, receipt: () => 'View deleted' })

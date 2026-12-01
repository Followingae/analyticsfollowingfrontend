'use client'
import { closestCenter, defaultDropAnimationSideEffects, DndContext, DragOverlay, KeyboardSensor, MouseSensor, pointerWithin, TouchSensor, useDndContext, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import type { Active, Announcements, CollisionDetection, DragEndEvent, DragStartEvent, DraggableAttributes, DraggableSyntheticListeners, DropAnimationFunction, Over } from '@dnd-kit/core'
import { horizontalListSortingStrategy, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Portal } from 'radix-ui'
import { createContext, useCallback, useContext, useMemo, useRef, type CSSProperties, type ReactNode, type Ref } from 'react'
import { usePortalTarget } from '@/platform/foundations/scope'
import { cn } from '@/platform/lib/cn'
import { DUR, EASE } from '@/platform/lib/motion/tokens'
import { boxId, changed, moveOf, spotOf, still } from './place.pure'
import type { SortableHandleProps, SortableItemProps, SortableListProps, SortableMove, SortablePlace, SortableRootProps, SortableSensor } from './sortable.types'

/* The only door to the drag engine. It decides nothing about looks: it marks what travels, what it stands over and what refuses it, and the caller paints.
   The whole folder is one chunk. Whoever draws it loads it when a list first needs it; every export is a component, so a dynamic import is enough. */
const curve = (c: readonly number[]): string => `cubic-bezier(${c.join(', ')})`
/** A mouse or a pen moves a few pixels before it holds, so a click stays a click. A finger rests for a moment, so the list still scrolls. */
const POINTER = { activationConstraint: { distance: 6 } }, TOUCH = { activationConstraint: { delay: 250, tolerance: 8 } }, KEYS = { coordinateGetter: sortableKeyboardCoordinates }
const ALL: readonly SortableSensor[] = ['pointer', 'touch', 'keys']
const SLIDE = { duration: DUR.base * 1000, easing: curve(EASE.standard) }
const STRATEGY = { column: verticalListSortingStrategy, row: horizontalListSortingStrategy, grid: rectSortingStrategy } as const
const TRAVELS = '[transform:translate3d(var(--sortable-x),var(--sortable-y),0)]', SLIDES = 'transition-transform dur-base ease-standard'
const travel = (x: number, y: number) => ({ '--sortable-x': `${x}px`, '--sortable-y': `${y}px` }) as CSSProperties
const at = (x: number, y: number): string => `translate3d(${x}px, ${y}px, 0)`

interface Rules { canDrop: SortableRootProps['canDrop']; role: string }
interface Hold { set: (el: HTMLElement | null) => void; listeners: DraggableSyntheticListeners; attributes: DraggableAttributes }
const RulesContext = createContext<Rules | null>(null), HoldContext = createContext<Hold | null>(null)
function useRules(): Rules { const r = useContext(RulesContext); if (r === null) throw new Error('A SortableList and a SortableItem stand inside a SortableRoot.'); return r }
function useHold(): Hold { const h = useContext(HoldContext); if (h === null) throw new Error('A SortableHandle stands inside a SortableItem.'); return h }

const startOf = (active: Active): SortablePlace | null => { const s = spotOf(active.data.current); return s?.kind === 'item' ? { list: s.list, index: s.index, count: s.count } : null }
const moveBy = (active: Active, over: Over | null): SortableMove | null => moveOf(String(active.id), spotOf(active.data.current), over === null ? null : spotOf(over.data.current))
const isBox = (id: string | number): boolean => String(id).startsWith(boxId(''))
/** What a travelling thing stands over. Under the pointer an item wins over the box of its list. In the gaps of its own list the nearest item is taken, so
 *  neighbours keep making room; in the free part of another list it is the list itself, which is its end. Without a pointer (keys) the nearest item, or an empty list. */
const collide: CollisionDetection = (args) => {
  const from = spotOf(args.active.data.current), hits = pointerWithin(args)
  if (hits.length === 0) return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter((d) => { const s = spotOf(d.data.current); return s !== null && (s.kind === 'item' || s.count === 0) }) })
  const item = hits.find((c) => !isBox(c.id)), box = hits[0]
  if (item) return [item]
  const list = box ? spotOf(args.droppableContainers.find((d) => d.id === box.id)?.data.current)?.list ?? null : null
  if (list === null || list !== from?.list) return hits
  const own = args.droppableContainers.filter((d) => { const s = spotOf(d.data.current); return s?.kind === 'item' && s.list === list })
  return own.length === 0 ? hits : closestCenter({ ...args, droppableContainers: own })
}
const fade = defaultDropAnimationSideEffects({ styles: { active: { opacity: '0' } } })
/** The overlay travels to the place its item took. Where the travel token is nothing (calm, reduced motion) it lands at once. */
const land: DropAnimationFunction = (args) => {
  const { active, dragOverlay, transform } = args
  if (Number.parseFloat(getComputedStyle(dragOverlay.node).getPropertyValue('--fp-travel')) === 0) return
  const x = transform.x - (dragOverlay.rect.left - active.rect.left), y = transform.y - (dragOverlay.rect.top - active.rect.top)
  if (x === transform.x && y === transform.y) return
  const shown = fade(args), run = dragOverlay.node.animate([{ transform: at(transform.x, transform.y) }, { transform: at(x, y) }], { duration: DUR.base * 1000, easing: curve(EASE.standard), fill: 'forwards' })
  return new Promise<void>((done) => { const end = () => { shown?.(); done() }; run.onfinish = end; run.oncancel = end })
}
/** Gives one element to the engine and to the caller's own ref. */
function useBoth<T extends HTMLElement>(engine: (el: HTMLElement | null) => void, own: Ref<T> | undefined): (el: T | null) => void {
  return useCallback((el: T | null) => { engine(el); if (typeof own === 'function') own(el); else if (own) own.current = el }, [engine, own])
}

function Overlay({ draw }: { draw: (id: string) => ReactNode }) {
  const { active } = useDndContext(), target = usePortalTarget()
  return <Portal.Portal container={target}><DragOverlay dropAnimation={land} className="z-toast!">{active ? draw(String(active.id)) : null}</DragOverlay></Portal.Portal>
}
/** Around every list a thing may travel between. */
export function SortableRoot({ announce, canDrop, onMove, onLift, onSettle, sensors = ALL, overlay, children }: SortableRootProps) {
  const target = usePortalTarget()
  const pointer = useSensor(MouseSensor, POINTER), touch = useSensor(TouchSensor, TOUCH), keys = useSensor(KeyboardSensor, KEYS)
  const on = useSensors(sensors.includes('pointer') ? pointer : null, sensors.includes('touch') ? touch : null, sensors.includes('keys') ? keys : null)
  const rules = useMemo<Rules>(() => ({ canDrop, role: announce.role }), [canDrop, announce.role])
  // The engine says a thing is over its own place the moment it is picked up. That is said only once it has been somewhere else.
  const away = useRef(false)
  const words = useMemo<Announcements>(() => {
    const lands = (m: SortableMove | null): m is SortableMove => m !== null && changed(m) && (canDrop?.(m) ?? true)
    const back = (active: Active) => { const from = startOf(active); return from ? announce.cancelled(String(active.id), from) : undefined }
    return {
      onDragStart: ({ active }) => { away.current = false; const from = startOf(active); return from ? announce.lifted(String(active.id), from) : undefined },
      onDragOver: ({ active, over }) => {
        const m = moveBy(active, over)
        if (m === null || (!changed(m) && !away.current)) return undefined
        away.current = true
        return canDrop?.(m) ?? true ? announce.over(m) : announce.refused?.(m)
      },
      onDragEnd: ({ active, over }) => { const m = moveBy(active, over); return lands(m) ? announce.dropped(m) : back(active) },
      onDragCancel: ({ active }) => back(active),
    }
  }, [announce, canDrop])
  const drop = (e: DragEndEvent) => { onSettle?.(); const m = moveBy(e.active, e.over); if (m !== null && changed(m) && (canDrop?.(m) ?? true)) onMove(m) }
  return (
    <DndContext sensors={on} collisionDetection={collide} accessibility={{ announcements: words, screenReaderInstructions: { draggable: announce.instructions }, container: target }} onDragStart={(e: DragStartEvent) => onLift?.(String(e.active.id))} onDragEnd={drop} onDragCancel={() => onSettle?.()}>
      <RulesContext.Provider value={rules}>{children}</RulesContext.Provider>
      {overlay ? <Overlay draw={overlay} /> : null}
    </DndContext>
  )
}
export function SortableList({ id, items, layout = 'column', ref, children, ...props }: SortableListProps) {
  const { canDrop } = useRules(), { active, over } = useDndContext()
  const box = useDroppable({ id: boxId(id), data: { box: { list: id, count: items.length } } }), set = useBoth(box.setNodeRef, ref)
  const from = active ? startOf(active) : null, move = active ? moveBy(active, over) : null
  const refused = active !== null && from !== null && from.list !== id && canDrop !== undefined && !canDrop({ id: String(active.id), from, to: { list: id, index: items.length, count: items.length + 1 } })
  return (
    <div ref={set} data-over={move !== null && move.to.list === id && !refused ? '' : undefined} data-refused={refused ? '' : undefined} {...props}>
      <SortableContext id={id} items={items as string[]} strategy={STRATEGY[layout]}>{children}</SortableContext>
    </div>
  )
}
export function SortableItem({ id, disabled = false, grip = 'handle', ref, className, children, ...props }: SortableItemProps) {
  const { role } = useRules(), s = useSortable({ id, disabled, transition: SLIDE, attributes: { roleDescription: role } }), set = useBoth(s.setNodeRef, ref)
  const hold = useMemo<Hold>(() => ({ set: s.setActivatorNodeRef, listeners: s.listeners, attributes: s.attributes }), [s.setActivatorNodeRef, s.listeners, s.attributes])
  // Held as a whole it answers the pointer and the finger only: the keys belong to a handle.
  const { onKeyDown: _keys, ...pointers } = s.listeners ?? {}
  return (
    <HoldContext.Provider value={hold}>
      <div ref={set} data-dragging={s.isDragging ? '' : undefined} data-over={s.isOver && !s.isDragging ? '' : undefined} data-disabled={disabled ? '' : undefined} {...props} {...(grip === 'self' ? pointers : null)} style={travel(s.transform?.x ?? 0, s.transform?.y ?? 0)} className={cn(s.transform !== null && TRAVELS, !still(s.transition) && SLIDES, 'data-[dragging]:z-float', grip === 'self' && 'touch-manipulation', className)}>{children}</div>
    </HoldContext.Provider>
  )
}
export function SortableHandle({ ref, className, ...props }: SortableHandleProps) {
  const hold = useHold(), set = useBoth(hold.set, ref)
  return <button type="button" ref={set} {...props} {...hold.attributes} {...hold.listeners} className={cn('touch-manipulation', className)} />
}

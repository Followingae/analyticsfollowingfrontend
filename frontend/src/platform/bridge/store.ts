/** The only two files that touch the browser's own storage are this one and today's. Both answer "nothing" where a browser has it switched off. */
export interface Store<T> { all: () => Promise<T[]>; put: (v: T) => Promise<void>; remove: (id: string) => Promise<void> }
const done = <R>(q: IDBRequest<R>): Promise<R> => new Promise((yes, no) => { q.onsuccess = () => yes(q.result); q.onerror = () => no(q.error ?? new Error('storage')) })
/** One table of one database, its rows by their idem. null: not available here, so nothing may be promised. */
export async function openStore<T extends { idem: string }>(name: string): Promise<Store<T> | null> {
  try {
    const open = indexedDB.open(`fp-${name}`, 1)
    open.onupgradeneeded = () => { open.result.createObjectStore('rows', { keyPath: 'idem' }) }
    const db = await done(open), rows = (mode: IDBTransactionMode) => db.transaction('rows', mode).objectStore('rows')
    return { all: () => done(rows('readonly').getAll() as IDBRequest<T[]>), put: async (v) => { await done(rows('readwrite').put(v)) }, remove: async (id) => { await done(rows('readwrite').delete(id)) } }
  } catch { return null }
}
/** Last choices of this browser: columns, shape, pane sizes. Never anything a person would miss. */
export const recall = (k: string): string | null => { try { return window.localStorage.getItem(`fp:${k}`) } catch { return null } }
export const remember = (k: string, v: string): void => { try { window.localStorage.setItem(`fp:${k}`, v) } catch { return /* Storage is full or switched off. The next visit starts from the default. */ } }

/** A comment that is no longer there. by: whose doing it was: its writer's own, or leadership's. original: what it said, which the server sends to
 *  leadership and to nobody else. */
export interface Deleted { by: 'their own' | 'leadership'; at: string | null; /** The reason leadership gave. */ why: string | null; original: string | null }
/** In place of a comment that was deleted: the row keeps its author and its time and says "Comment deleted". Leadership may look at what it said, with
 *  who took it away and when. An entry of the Log is never deleted, and a comment that was logged stays while its entry does. */
export interface DeletedMarkProps { deleted: Deleted }

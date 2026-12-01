/** What a comment said before it was changed. */
export interface EarlierVersion { body: string; at: string }
/** The word "edited" after the last word of a comment, which opens every earlier version, newest first, each with its time. Everybody who can read
 *  the thread can read them. A message that left for a creator or a client cannot be changed, so only comments carry it. Never changed: not drawn. */
export interface EditedMarkProps { at: string; versions: readonly EarlierVersion[] }

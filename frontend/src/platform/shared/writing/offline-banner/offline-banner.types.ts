/** A band under the header of the Log, a thread or a conversation while the device has no connection, with how many things wait to be saved.
 *  Entries and comments are kept on the device and saved in order when the connection is back. Nothing that reaches a creator or a client ever
 *  waits unseen: there the band says the request did not go. Back online it says how many were saved, then leaves. Online: not drawn. */
export interface OfflineBannerProps {
  /** back: the connection has just returned. */
  state: 'offline' | 'back' | 'online'
  /** Entries and comments that wait on this device. */
  waiting: number
  /** back: how many of them were saved. */
  saved?: number
  /** keeps: this place keeps what is written. plain: nothing here is kept, so it only says there is no connection. */
  form?: 'keeps' | 'plain'
}

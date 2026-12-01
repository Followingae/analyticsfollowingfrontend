/** What a push carries. Its words are the server's, and it never holds an amount, a phone number or a client's quoted words. url: always a page of the
 *  team's own, so a press opens the exact thing. tag: what it is about, so a newer one takes the place of an older. n: the number on the app's icon.
 *  done: an entry that is the person's and due: the one action, where the device has one. */
export interface PushPayload { title: string; body: string; url: `/work/${string}`; tag: string; at: string; n: number; done: string | null }
/** A push as the system draws it, for the Kit and nowhere else: the service worker shows it, and the phone decides how it looks. */
export interface PushNotificationProps { payload: PushPayload; device?: 'phone' | 'computer' }

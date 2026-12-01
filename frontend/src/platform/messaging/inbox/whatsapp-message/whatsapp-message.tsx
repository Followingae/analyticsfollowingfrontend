import { Stub } from '@/platform/core/feedback/stub'
import type { DeliveryTicksProps, WhatsAppMessageProps } from './whatsapp-message.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function WhatsAppMessage(_props: WhatsAppMessageProps) {
  return <Stub name="WhatsAppMessage" size="row-2" parts={['mark', 'name', 'time', 'ticks', 'body', 'template', 'place']} />
}
export function DeliveryTicks(_props: DeliveryTicksProps) {
  return <Stub name="DeliveryTicks" size="text" parts={['ticks', 'words']} />
}

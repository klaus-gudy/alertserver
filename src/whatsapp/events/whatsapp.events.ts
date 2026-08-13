import {
  WhatsAppInboundMessage,
  WhatsAppMessageStatus,
} from '../interfaces/whatsapp-webhook.interface';

/** Emit this event from anywhere in the app to send a WhatsApp notification. */
export const WHATSAPP_SEND_NOTIFICATION_EVENT = 'whatsapp.notification.send';

/** Emitted by the webhook controller when Meta delivers an inbound message. */
export const WHATSAPP_MESSAGE_RECEIVED_EVENT = 'whatsapp.message.received';

/** Emitted by the webhook controller when Meta delivers a delivery/read status update. */
export const WHATSAPP_STATUS_UPDATED_EVENT = 'whatsapp.status.updated';

export class WhatsAppNotificationEvent {
  constructor(
    public readonly to: string,
    public readonly message: string,
  ) {}
}

export class WhatsAppMessageReceivedEvent {
  constructor(public readonly message: WhatsAppInboundMessage) {}
}

export class WhatsAppStatusUpdatedEvent {
  constructor(public readonly status: WhatsAppMessageStatus) {}
}

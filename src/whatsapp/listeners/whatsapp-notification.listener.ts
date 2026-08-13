import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  WHATSAPP_SEND_NOTIFICATION_EVENT,
  WhatsAppNotificationEvent,
} from '../events/whatsapp.events';
import { WhatsAppService } from '../whatsapp.service';

/**
 * Default entry point for sending WhatsApp notifications: any module can
 * `eventEmitter.emit(WHATSAPP_SEND_NOTIFICATION_EVENT, new WhatsAppNotificationEvent(to, message))`
 * without depending on the WhatsApp module directly.
 */
@Injectable()
export class WhatsAppNotificationListener {
  private readonly logger = new Logger(WhatsAppNotificationListener.name);

  constructor(private readonly whatsAppService: WhatsAppService) {}

  @OnEvent(WHATSAPP_SEND_NOTIFICATION_EVENT)
  async handleSendNotification(
    event: WhatsAppNotificationEvent,
  ): Promise<void> {
    try {
      await this.whatsAppService.sendTextMessage(event.to, event.message);
    } catch (error) {
      this.logger.error(
        `Failed to deliver WhatsApp notification to ${event.to}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

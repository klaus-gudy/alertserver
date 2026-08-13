import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  WhatsAppSendResult,
  WhatsAppTemplateComponent,
} from './interfaces/whatsapp-message.interface';
import {
  WHATSAPP_PROVIDER,
  type WhatsAppProvider,
} from './interfaces/whatsapp-provider.interface';

/**
 * Public API for sending WhatsApp notifications. Depends only on the
 * WhatsAppProvider abstraction, so the underlying transport (Meta Cloud API
 * today, a different BSP tomorrow) can be swapped via DI without touching
 * callers.
 */
@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    @Inject(WHATSAPP_PROVIDER) private readonly provider: WhatsAppProvider,
  ) {}

  async sendTextMessage(
    to: string,
    body: string,
    previewUrl = false,
  ): Promise<WhatsAppSendResult> {
    this.logger.log(`Sending WhatsApp text message to ${to}`);
    return this.provider.sendMessage({ type: 'text', to, body, previewUrl });
  }

  async sendTemplateMessage(
    to: string,
    templateName: string,
    languageCode: string,
    components?: WhatsAppTemplateComponent[],
  ): Promise<WhatsAppSendResult> {
    this.logger.log(
      `Sending WhatsApp template "${templateName}" message to ${to}`,
    );
    return this.provider.sendMessage({
      type: 'template',
      to,
      templateName,
      languageCode,
      components,
    });
  }
}

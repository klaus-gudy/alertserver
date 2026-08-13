import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { WhatsAppConfig } from '../config/whatsapp.config';
import {
  WhatsAppOutboundMessage,
  WhatsAppSendResult,
} from '../interfaces/whatsapp-message.interface';
import { WhatsAppProvider } from '../interfaces/whatsapp-provider.interface';

interface MetaSendMessageResponse {
  messages?: { id: string }[];
}

/**
 * Meta WhatsApp Cloud API implementation of WhatsAppProvider.
 * https://developers.facebook.com/docs/whatsapp/cloud-api/reference/messages
 */
@Injectable()
export class MetaWhatsAppProvider implements WhatsAppProvider {
  private readonly logger = new Logger(MetaWhatsAppProvider.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async sendMessage(
    message: WhatsAppOutboundMessage,
  ): Promise<WhatsAppSendResult> {
    const { accessToken, phoneNumberId, apiVersion } =
      this.configService.getOrThrow<WhatsAppConfig>('whatsapp');
    const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

    try {
      const response = await firstValueFrom(
        this.httpService.post<MetaSendMessageResponse>(
          url,
          this.buildPayload(message),
          { headers: { Authorization: `Bearer ${accessToken}` } },
        ),
      );

      const messageId = response.data.messages?.[0]?.id ?? '';
      return { messageId, to: message.to, raw: response.data };
    } catch (error) {
      const details: unknown =
        error instanceof AxiosError ? error.response?.data : error;
      this.logger.error(
        `Failed to send WhatsApp message to ${message.to}: ${JSON.stringify(details)}`,
      );
      throw error;
    }
  }

  private buildPayload(
    message: WhatsAppOutboundMessage,
  ): Record<string, unknown> {
    const base = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: message.to,
    };

    if (message.type === 'text') {
      return {
        ...base,
        type: 'text',
        text: {
          body: message.body,
          preview_url: message.previewUrl ?? false,
        },
      };
    }

    return {
      ...base,
      type: 'template',
      template: {
        name: message.templateName,
        language: { code: message.languageCode },
        components: message.components ?? [],
      },
    };
  }
}

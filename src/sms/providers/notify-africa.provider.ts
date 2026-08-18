import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { NotifyConfig } from '../config/notify.config';
import {
  SmsOutboundMessage,
  SmsSendResult,
} from '../interfaces/sms-message.interface';
import { SmsProvider } from '../interfaces/sms-provider.interface';

const NOTIFY_AFRICA_SEND_SMS_URL =
  'https://api.notify.africa/api/v1/api/messages/send';

interface NotifyAfricaSendResponse {
  status: number;
  message: string;
  timestamp: string;
  path: string;
  data: {
    messageId: string;
    status: string;
  };
}

/**
 * Notify Africa implementation of SmsProvider.
 * https://api.notify.africa
 */
@Injectable()
export class NotifyAfricaProvider implements SmsProvider {
  private readonly logger = new Logger(NotifyAfricaProvider.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async sendSms(message: SmsOutboundMessage): Promise<SmsSendResult> {
    const { apiKey, senderId } =
      this.configService.getOrThrow<NotifyConfig>('notify');

    try {
      const response = await firstValueFrom(
        this.httpService.post<NotifyAfricaSendResponse>(
          NOTIFY_AFRICA_SEND_SMS_URL,
          {
            phone_number: message.phoneNumber,
            message: message.message,
            sender_id: senderId,
          },
          { headers: { Authorization: `Bearer ${apiKey}` } },
        ),
      );

      return {
        messageId: response.data.data.messageId,
        status: response.data.data.status,
        phoneNumber: message.phoneNumber,
        raw: response.data,
      };
    } catch (error) {
      const details: unknown =
        error instanceof AxiosError ? error.response?.data : error;
      this.logger.error(
        `Failed to send SMS to ${message.phoneNumber}: ${JSON.stringify(details)}`,
      );
      throw error;
    }
  }
}

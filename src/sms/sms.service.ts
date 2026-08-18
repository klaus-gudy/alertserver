import { Inject, Injectable, Logger } from '@nestjs/common';
import { AxiosError } from 'axios';
import { NotificationChannel } from '../notifications/enums/notification-channel.enum';
import { NotificationSource } from '../notifications/enums/notification-source.enum';
import { NotificationsService } from '../notifications/notifications.service';
import { SmsSendResult } from './interfaces/sms-message.interface';
import {
  SMS_PROVIDER,
  type SmsProvider,
} from './interfaces/sms-provider.interface';

export interface SendSmsMeta {
  source: NotificationSource;
  sourceDetail?: string;
  callerService?: string;
  referenceId?: string;
}

/**
 * Public API for sending SMS notifications. Depends only on the
 * SmsProvider abstraction, so the underlying transport (Notify Africa
 * today, a different gateway tomorrow) can be swapped via DI without
 * touching callers. Every send is recorded in NotificationsService before
 * and after the provider call, independent of whether it succeeds.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(
    @Inject(SMS_PROVIDER) private readonly provider: SmsProvider,
    private readonly notificationsService: NotificationsService,
  ) {}

  async sendSms(
    phoneNumber: string,
    message: string,
    meta: SendSmsMeta,
  ): Promise<SmsSendResult> {
    this.logger.log(`Sending SMS to ${phoneNumber}`);

    const notificationId = await this.notificationsService.createPending({
      channel: NotificationChannel.SMS,
      source: meta.source,
      sourceDetail: meta.sourceDetail,
      callerService: meta.callerService,
      recipient: phoneNumber,
      payload: { message },
      referenceId: meta.referenceId,
    });

    try {
      const result = await this.provider.sendSms({ phoneNumber, message });
      await this.notificationsService.markSent(notificationId, {
        providerMessageId: result.messageId,
        providerResponse: result.raw,
      });
      return { ...result, notificationId };
    } catch (error) {
      await this.notificationsService.markFailed(notificationId, {
        errorMessage: error instanceof Error ? error.message : String(error),
        providerResponse:
          error instanceof AxiosError ? error.response?.data : undefined,
      });
      throw error;
    }
  }
}

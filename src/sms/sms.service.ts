import { Inject, Injectable, Logger } from '@nestjs/common';
import { SmsSendResult } from './interfaces/sms-message.interface';
import {
  SMS_PROVIDER,
  type SmsProvider,
} from './interfaces/sms-provider.interface';

/**
 * Public API for sending SMS notifications. Depends only on the
 * SmsProvider abstraction, so the underlying transport (Notify Africa
 * today, a different gateway tomorrow) can be swapped via DI without
 * touching callers.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(@Inject(SMS_PROVIDER) private readonly provider: SmsProvider) {}

  async sendSms(phoneNumber: string, message: string): Promise<SmsSendResult> {
    this.logger.log(`Sending SMS to ${phoneNumber}`);
    return this.provider.sendSms({ phoneNumber, message });
  }
}

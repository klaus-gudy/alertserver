import { SmsOutboundMessage, SmsSendResult } from './sms-message.interface';

/**
 * Abstraction every SMS transport (Notify Africa today, a different
 * gateway tomorrow) must implement. Callers (SmsService) depend on this
 * interface only, never on a concrete provider's HTTP client.
 */
export interface SmsProvider {
  sendSms(message: SmsOutboundMessage): Promise<SmsSendResult>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');

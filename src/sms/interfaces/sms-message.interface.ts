export interface SmsOutboundMessage {
  phoneNumber: string;
  message: string;
}

export interface SmsSendResult {
  messageId: string;
  status: string;
  phoneNumber: string;
  raw?: unknown;
  notificationId?: string | null;
}

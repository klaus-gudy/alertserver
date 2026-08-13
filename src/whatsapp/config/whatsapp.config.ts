import { registerAs } from '@nestjs/config';

export interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  apiVersion: string;
  webhookVerifyToken: string;
}

export default registerAs('whatsapp', (): WhatsAppConfig => ({
  accessToken: process.env.WHATSAPP_ACCESS_TOKEN ?? '',
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID ?? '',
  apiVersion: process.env.WHATSAPP_API_VERSION ?? 'v21.0',
  webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN ?? '',
}));

import { registerAs } from '@nestjs/config';

export interface NotifyConfig {
  apiKey: string;
  senderId: string;
}

export default registerAs('notify', (): NotifyConfig => ({
  apiKey: process.env.NOTIFY_API_KEY ?? '',
  senderId: process.env.NOTIFY_SENDER_ID ?? '',
}));

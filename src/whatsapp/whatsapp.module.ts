import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import whatsappConfig from './config/whatsapp.config';
import { WHATSAPP_PROVIDER } from './interfaces/whatsapp-provider.interface';
import { WhatsAppNotificationListener } from './listeners/whatsapp-notification.listener';
import { MetaWhatsAppProvider } from './providers/meta-whatsapp.provider';
import { WhatsAppTestController } from './whatsapp-test.controller';
import { WhatsAppWebhookController } from './whatsapp-webhook.controller';
import { WhatsAppService } from './whatsapp.service';

@Module({
  imports: [ConfigModule.forFeature(whatsappConfig), HttpModule],
  controllers: [WhatsAppWebhookController, WhatsAppTestController],
  providers: [
    WhatsAppService,
    WhatsAppNotificationListener,
    { provide: WHATSAPP_PROVIDER, useClass: MetaWhatsAppProvider },
  ],
  exports: [WhatsAppService],
})
export class WhatsAppModule {}

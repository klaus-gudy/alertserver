import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotificationsModule } from '../notifications/notifications.module';
import notifyConfig from './config/notify.config';
import { SMS_PROVIDER } from './interfaces/sms-provider.interface';
import { NotifyAfricaProvider } from './providers/notify-africa.provider';
import { SmsController } from './sms.controller';
import { SmsService } from './sms.service';

@Module({
  imports: [
    ConfigModule.forFeature(notifyConfig),
    HttpModule,
    NotificationsModule,
  ],
  controllers: [SmsController],
  providers: [
    SmsService,
    { provide: SMS_PROVIDER, useClass: NotifyAfricaProvider },
  ],
  exports: [SmsService],
})
export class SmsModule {}

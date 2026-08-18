import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('AlertServer API')
    .setDescription(
      'Notification service. Currently exposes the WhatsApp Cloud API integration ' +
        '(Meta webhook verification/inbound events plus a manual test endpoint) and ' +
        'SMS sending via Notify Africa.',
    )
    .setVersion('1.0')
    .addTag(
      'whatsapp-webhook',
      'Meta-facing endpoints: subscription verification and inbound events',
    )
    .addTag(
      'whatsapp-testing',
      'Manual endpoint for exercising outbound sends during development',
    )
    .addTag(
      'sms',
      'Outbound SMS via the configured SmsProvider (Notify Africa)',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3033);
}
void bootstrap();

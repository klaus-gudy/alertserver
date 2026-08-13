import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Query,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WhatsAppConfig } from './config/whatsapp.config';
import {
  WHATSAPP_MESSAGE_RECEIVED_EVENT,
  WHATSAPP_STATUS_UPDATED_EVENT,
  WhatsAppMessageReceivedEvent,
  WhatsAppStatusUpdatedEvent,
} from './events/whatsapp.events';
import type { WhatsAppWebhookPayload } from './interfaces/whatsapp-webhook.interface';

/**
 * Meta calls this endpoint directly: GET to verify the webhook subscription,
 * POST to deliver inbound messages and message status updates. This is the
 * module's default, always-on listener — received events are re-emitted on
 * the app's internal event bus so other modules can react without coupling
 * to WhatsApp specifics.
 */
@Controller('whatsapp/webhook')
export class WhatsAppWebhookController {
  private readonly logger = new Logger(WhatsAppWebhookController.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  @Get()
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') verifyToken: string,
    @Query('hub.challenge') challenge: string,
  ): string {
    const expectedToken =
      this.configService.getOrThrow<WhatsAppConfig>(
        'whatsapp',
      ).webhookVerifyToken;

    if (mode === 'subscribe' && verifyToken === expectedToken) {
      this.logger.log('Webhook verification succeeded');
      return challenge;
    }

    this.logger.warn('Webhook verification failed');
    throw new ForbiddenException('Invalid webhook verification request');
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  receive(@Body() payload: WhatsAppWebhookPayload): { received: true } {
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        for (const message of change.value.messages ?? []) {
          this.eventEmitter.emit(
            WHATSAPP_MESSAGE_RECEIVED_EVENT,
            new WhatsAppMessageReceivedEvent(message),
          );
        }
        for (const status of change.value.statuses ?? []) {
          this.eventEmitter.emit(
            WHATSAPP_STATUS_UPDATED_EVENT,
            new WhatsAppStatusUpdatedEvent(status),
          );
        }
      }
    }

    return { received: true };
  }
}

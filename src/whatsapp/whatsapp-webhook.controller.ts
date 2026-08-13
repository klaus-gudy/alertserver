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
import {
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { WhatsAppConfig } from './config/whatsapp.config';
import { WhatsAppWebhookPayloadDto } from './dto/whatsapp-webhook-payload.dto';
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
@ApiTags('whatsapp-webhook')
@Controller('whatsapp/webhook')
export class WhatsAppWebhookController {
  private readonly logger = new Logger(WhatsAppWebhookController.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Verify webhook subscription',
    description:
      'Meta calls this once when you register the callback URL in the App Dashboard. ' +
      'Echoes back hub.challenge if hub.verify_token matches WHATSAPP_WEBHOOK_VERIFY_TOKEN.',
  })
  @ApiQuery({ name: 'hub.mode', example: 'subscribe' })
  @ApiQuery({ name: 'hub.verify_token', example: 'test-verify-token' })
  @ApiQuery({ name: 'hub.challenge', example: '1158201444' })
  @ApiOkResponse({
    description: 'Verification succeeded; the challenge value is echoed back',
    schema: { type: 'string', example: '1158201444' },
  })
  @ApiForbiddenResponse({ description: 'Mode or verify token did not match' })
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
  @ApiOperation({
    summary: 'Receive inbound messages and status updates',
    description:
      'Meta POSTs here for every inbound message and delivery/read status change. ' +
      'Payload shape varies by message type; this handler emits internal events for ' +
      'WHATSAPP_MESSAGE_RECEIVED_EVENT and WHATSAPP_STATUS_UPDATED_EVENT rather than ' +
      'processing content directly. Must always respond 200 quickly or Meta will retry/disable the subscription.',
  })
  @ApiBody({ type: WhatsAppWebhookPayloadDto })
  @ApiOkResponse({
    description: 'Event(s) accepted and dispatched internally',
    schema: { example: { received: true } },
  })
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

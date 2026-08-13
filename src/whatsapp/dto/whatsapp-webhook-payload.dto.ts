import { ApiProperty } from '@nestjs/swagger';

/**
 * These classes exist purely so Swagger can render the shape of Meta's
 * webhook payload. The actual @Body() handler in WhatsAppWebhookController
 * stays typed against the plain WhatsAppWebhookPayload interface (see
 * ../interfaces/whatsapp-webhook.interface.ts) so the global ValidationPipe's
 * whitelist never strips fields from real, polymorphic Meta payloads
 * (message types beyond plain text carry additional properties these
 * classes don't model).
 */

export class WhatsAppWebhookMetadataDto {
  @ApiProperty({ example: '15550001111' })
  display_phone_number: string;

  @ApiProperty({ example: '1234567890' })
  phone_number_id: string;
}

export class WhatsAppContactProfileDto {
  @ApiProperty({ example: 'Jane Doe' })
  name: string;
}

export class WhatsAppContactDto {
  @ApiProperty({ type: () => WhatsAppContactProfileDto })
  profile: WhatsAppContactProfileDto;

  @ApiProperty({ example: '15559998888' })
  wa_id: string;
}

export class WhatsAppInboundTextDto {
  @ApiProperty({ example: 'Hi there!' })
  body: string;
}

export class WhatsAppInboundMessageDto {
  @ApiProperty({ example: '15559998888' })
  from: string;

  @ApiProperty({ example: 'wamid.HBgLMTU1NTk5OTg4ODgVAgASGA==' })
  id: string;

  @ApiProperty({ example: '1690000000' })
  timestamp: string;

  @ApiProperty({
    example: 'text',
    description: 'Meta message type, e.g. text, image, button, interactive',
  })
  type: string;

  @ApiProperty({ type: () => WhatsAppInboundTextDto, required: false })
  text?: WhatsAppInboundTextDto;
}

export class WhatsAppMessageStatusDto {
  @ApiProperty({ example: 'wamid.HBgLMTU1NTk5OTg4ODgVAgASGA==' })
  id: string;

  @ApiProperty({
    example: 'delivered',
    enum: ['sent', 'delivered', 'read', 'failed'],
  })
  status: 'sent' | 'delivered' | 'read' | 'failed';

  @ApiProperty({ example: '1690000000' })
  timestamp: string;

  @ApiProperty({ example: '15559998888' })
  recipient_id: string;
}

export class WhatsAppWebhookValueDto {
  @ApiProperty({ example: 'whatsapp' })
  messaging_product: 'whatsapp';

  @ApiProperty({ type: () => WhatsAppWebhookMetadataDto })
  metadata: WhatsAppWebhookMetadataDto;

  @ApiProperty({ type: () => [WhatsAppContactDto], required: false })
  contacts?: WhatsAppContactDto[];

  @ApiProperty({ type: () => [WhatsAppInboundMessageDto], required: false })
  messages?: WhatsAppInboundMessageDto[];

  @ApiProperty({ type: () => [WhatsAppMessageStatusDto], required: false })
  statuses?: WhatsAppMessageStatusDto[];
}

export class WhatsAppWebhookChangeDto {
  @ApiProperty({ example: 'messages' })
  field: string;

  @ApiProperty({ type: () => WhatsAppWebhookValueDto })
  value: WhatsAppWebhookValueDto;
}

export class WhatsAppWebhookEntryDto {
  @ApiProperty({ example: '102290129340398' })
  id: string;

  @ApiProperty({ type: () => [WhatsAppWebhookChangeDto] })
  changes: WhatsAppWebhookChangeDto[];
}

export class WhatsAppWebhookPayloadDto {
  @ApiProperty({ example: 'whatsapp_business_account' })
  object: string;

  @ApiProperty({ type: () => [WhatsAppWebhookEntryDto] })
  entry: WhatsAppWebhookEntryDto[];
}

import { ApiProperty } from '@nestjs/swagger';

/** Swagger-facing mirror of WhatsAppSendResult, used only for response documentation. */
export class WhatsAppSendResultDto {
  @ApiProperty({
    description: "Meta's identifier for the sent message",
    example: 'wamid.HBgLMTU1NTUxMjM0NTcVAgARGBI1QTRCRUUxN0YyRTVDQTk4RkQA',
  })
  messageId: string;

  @ApiProperty({
    description: 'Recipient phone number the message was sent to',
    example: '15551234567',
  })
  to: string;

  @ApiProperty({
    description: "Raw response body returned by Meta's Cloud API",
    required: false,
  })
  raw?: unknown;
}

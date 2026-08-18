import { ApiProperty } from '@nestjs/swagger';

/** Swagger-facing mirror of SmsSendResult, used only for response documentation. */
export class SmsSendResultDto {
  @ApiProperty({
    description: "Notify Africa's identifier for the sent message",
    example: '156023',
  })
  messageId: string;

  @ApiProperty({
    description: 'Delivery status reported by Notify Africa',
    example: 'PROCESSING',
  })
  status: string;

  @ApiProperty({
    description: 'Recipient phone number the message was sent to',
    example: '255689737459',
  })
  phoneNumber: string;

  @ApiProperty({
    description: 'Raw response body returned by Notify Africa',
    required: false,
  })
  raw?: unknown;
}

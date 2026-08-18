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

  @ApiProperty({
    description:
      'Id of the audit row recorded for this send, or null if the audit write itself failed',
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    nullable: true,
  })
  notificationId: string | null;
}

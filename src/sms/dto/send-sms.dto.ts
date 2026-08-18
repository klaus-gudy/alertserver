import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class SendSmsDto {
  @ApiProperty({
    description:
      'Recipient phone number in international format, without the leading "+"',
    example: '255689737459',
  })
  @IsString()
  @Matches(/^\d{6,15}$/, {
    message:
      'phoneNumber must be digits only, in international format without "+" (e.g. 255689737459)',
  })
  phoneNumber: string;

  @ApiProperty({
    description: 'Free-text message body to send',
    example: 'Your order has shipped!',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    description:
      'Optional caller-supplied id to correlate this notification with your own business event (e.g. an order id)',
    example: 'order-58312',
    required: false,
  })
  @IsOptional()
  @IsString()
  referenceId?: string;
}

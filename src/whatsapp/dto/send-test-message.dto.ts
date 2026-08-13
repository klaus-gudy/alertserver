import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class SendTestMessageDto {
  @ApiProperty({
    description:
      'Recipient phone number in E.164 format, without the leading "+"',
    example: '15551234567',
  })
  @IsString()
  @Matches(/^\d{6,15}$/, {
    message:
      'to must be a phone number in E.164 format without the "+" (e.g. 15551234567)',
  })
  to: string;

  @ApiProperty({
    description: 'Free-text message body to send',
    example: 'Your order has shipped!',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}

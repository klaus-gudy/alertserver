import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class SendTestMessageDto {
  @IsString()
  @Matches(/^\d{6,15}$/, {
    message:
      'to must be a phone number in E.164 format without the "+" (e.g. 15551234567)',
  })
  to: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}

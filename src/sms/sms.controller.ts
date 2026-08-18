import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendSmsDto } from './dto/send-sms.dto';
import { SmsSendResultDto } from './dto/sms-send-result.dto';
import { SmsSendResult } from './interfaces/sms-message.interface';
import { SmsService } from './sms.service';

/**
 * Receives a { phoneNumber, message } payload and sends it as an SMS
 * through the configured provider (currently Notify Africa).
 */
@ApiTags('sms')
@Controller('sms')
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  @Post('send')
  @ApiOperation({
    summary: 'Send an SMS',
    description:
      'Sends an SMS via SmsService, which delegates to the configured SmsProvider (Notify Africa).',
  })
  @ApiOkResponse({
    description: 'SMS accepted by the provider',
    type: SmsSendResultDto,
  })
  sendSms(@Body() dto: SendSmsDto): Promise<SmsSendResult> {
    return this.smsService.sendSms(dto.phoneNumber, dto.message);
  }
}

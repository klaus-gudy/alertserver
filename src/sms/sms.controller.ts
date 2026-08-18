import { Body, Controller, Headers, Post, UseGuards } from '@nestjs/common';
import {
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  CLIENT_SERVICE_HEADER,
  RequireClientServiceGuard,
} from '../common/guards/require-client-service.guard';
import { NotificationSource } from '../notifications/enums/notification-source.enum';
import { SendSmsDto } from './dto/send-sms.dto';
import { SmsSendResultDto } from './dto/sms-send-result.dto';
import { SmsSendResult } from './interfaces/sms-message.interface';
import { SmsService } from './sms.service';

/**
 * Receives a { phoneNumber, message } payload and sends it as an SMS
 * through the configured provider (currently Notify Africa). Every send is
 * recorded in the notification audit log, attributed to the calling
 * service via the required X-Client-Service header.
 */
@ApiTags('sms')
@Controller('sms')
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  @Post('send')
  @UseGuards(RequireClientServiceGuard)
  @ApiOperation({
    summary: 'Send an SMS',
    description:
      'Sends an SMS via SmsService, which delegates to the configured SmsProvider (Notify Africa). ' +
      'Every attempt is recorded in the notification audit log.',
  })
  @ApiHeader({
    name: CLIENT_SERVICE_HEADER,
    description: 'Name of the calling service, e.g. "jarvis"',
    required: true,
    example: 'jarvis',
  })
  @ApiOkResponse({
    description: 'SMS accepted by the provider',
    type: SmsSendResultDto,
  })
  sendSms(
    @Body() dto: SendSmsDto,
    @Headers(CLIENT_SERVICE_HEADER) callerService: string,
  ): Promise<SmsSendResult> {
    return this.smsService.sendSms(dto.phoneNumber, dto.message, {
      source: NotificationSource.API,
      sourceDetail: 'POST /sms/send',
      callerService,
      referenceId: dto.referenceId,
    });
  }
}

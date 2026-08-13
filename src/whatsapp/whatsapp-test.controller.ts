import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendTestMessageDto } from './dto/send-test-message.dto';
import { WhatsAppSendResultDto } from './dto/whatsapp-send-result.dto';
import { WhatsAppSendResult } from './interfaces/whatsapp-message.interface';
import { WhatsAppService } from './whatsapp.service';

/**
 * Manual trigger for exercising the WhatsApp integration during
 * development/testing: POST a { to, message } payload and it sends
 * immediately via WhatsAppService, bypassing the internal event bus.
 */
@ApiTags('whatsapp-testing')
@Controller('whatsapp/test')
export class WhatsAppTestController {
  constructor(private readonly whatsAppService: WhatsAppService) {}

  @Post('send')
  @ApiOperation({
    summary: 'Send a WhatsApp text message directly',
    description:
      'Calls WhatsAppService.sendTextMessage immediately, bypassing the ' +
      'WHATSAPP_SEND_NOTIFICATION_EVENT bus. Use this to confirm credentials ' +
      'and the Meta Cloud API path work end to end.',
  })
  @ApiOkResponse({
    description: "Meta accepted the message; messageId is Meta's message id",
    type: WhatsAppSendResultDto,
  })
  sendTestMessage(
    @Body() dto: SendTestMessageDto,
  ): Promise<WhatsAppSendResult> {
    return this.whatsAppService.sendTextMessage(dto.to, dto.message);
  }
}

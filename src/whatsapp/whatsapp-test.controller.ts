import { Body, Controller, Post } from '@nestjs/common';
import { SendTestMessageDto } from './dto/send-test-message.dto';
import { WhatsAppSendResult } from './interfaces/whatsapp-message.interface';
import { WhatsAppService } from './whatsapp.service';

/**
 * Manual trigger for exercising the WhatsApp integration during
 * development/testing: POST a { to, message } payload and it sends
 * immediately via WhatsAppService, bypassing the internal event bus.
 */
@Controller('whatsapp/test')
export class WhatsAppTestController {
  constructor(private readonly whatsAppService: WhatsAppService) {}

  @Post('send')
  sendTestMessage(
    @Body() dto: SendTestMessageDto,
  ): Promise<WhatsAppSendResult> {
    return this.whatsAppService.sendTextMessage(dto.to, dto.message);
  }
}

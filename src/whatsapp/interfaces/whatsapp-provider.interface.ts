import {
  WhatsAppOutboundMessage,
  WhatsAppSendResult,
} from './whatsapp-message.interface';

/**
 * Abstraction every WhatsApp transport (Meta Cloud API, a BSP, a future
 * provider) must implement. Callers (WhatsAppService) depend on this
 * interface only, never on a concrete provider's SDK/HTTP client.
 */
export interface WhatsAppProvider {
  sendMessage(message: WhatsAppOutboundMessage): Promise<WhatsAppSendResult>;
}

export const WHATSAPP_PROVIDER = Symbol('WHATSAPP_PROVIDER');

export interface WhatsAppTextMessage {
  type: 'text';
  to: string;
  body: string;
  previewUrl?: boolean;
}

export interface WhatsAppTemplateComponent {
  type: 'header' | 'body' | 'button';
  parameters: Array<{ type: string; text?: string; [key: string]: unknown }>;
}

export interface WhatsAppTemplateMessage {
  type: 'template';
  to: string;
  templateName: string;
  languageCode: string;
  components?: WhatsAppTemplateComponent[];
}

export type WhatsAppOutboundMessage =
  WhatsAppTextMessage | WhatsAppTemplateMessage;

export interface WhatsAppSendResult {
  messageId: string;
  to: string;
  raw?: unknown;
}

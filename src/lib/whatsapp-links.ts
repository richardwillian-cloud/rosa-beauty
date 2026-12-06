import { SALON } from './salon';

/**
 * Links "click to chat". O botão APENAS abre a conversa com o texto preenchido;
 * a cliente confere e toca em enviar. Nada é enviado automaticamente.
 */
export function buildWhatsAppLink(message: string, phone: string = SALON.whatsappInternational): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const GENERAL_INQUIRY_MESSAGE =
  'Olá! Tudo bem? Gostaria de conhecer melhor os serviços oferecidos pelo Rosa Beauty Concept. ' +
  'Poderiam, por gentileza, me informar quais serviços estão disponíveis, seus valores e os detalhes dos procedimentos? ' +
  'Agradeço desde já!';

export function serviceInquiryMessage(serviceName: string): string {
  return (
    `Olá! Tudo bem? Tenho interesse no serviço ${serviceName} oferecido pelo Rosa Beauty Concept. ` +
    'Poderiam, por gentileza, me informar o valor, os detalhes do procedimento e a disponibilidade para agendamento? ' +
    'Agradeço desde já!'
  );
}

/** Botão "Agendar": abre o WhatsApp do salão com o pedido de horário já escrito. */
export const SCHEDULE_MESSAGE =
  'Olá! Tudo bem? Gostaria de agendar um horário no Rosa Beauty Concept. ' +
  'Poderiam, por gentileza, me informar os dias e horários disponíveis? ' +
  'Agradeço desde já!';

export function scheduleServiceMessage(serviceName: string): string {
  return (
    `Olá! Tudo bem? Gostaria de agendar o serviço ${serviceName} no Rosa Beauty Concept. ` +
    'Poderiam, por gentileza, me informar os dias e horários disponíveis? ' +
    'Agradeço desde já!'
  );
}

export const scheduleLink = () => buildWhatsAppLink(SCHEDULE_MESSAGE);
export const scheduleServiceLink = (serviceName: string) => buildWhatsAppLink(scheduleServiceMessage(serviceName));
export const generalInquiryLink = () => buildWhatsAppLink(GENERAL_INQUIRY_MESSAGE);
export const serviceInquiryLink = (serviceName: string) => buildWhatsAppLink(serviceInquiryMessage(serviceName));

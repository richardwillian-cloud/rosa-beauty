import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppLink, generalInquiryLink, GENERAL_INQUIRY_MESSAGE, scheduleLink, scheduleServiceLink, scheduleServiceMessage,
  SCHEDULE_MESSAGE, serviceInquiryLink, serviceInquiryMessage,
} from '@/lib/whatsapp-links';
import { formatLocalDateTime, toLocalParts } from '@/lib/datetime';
import { hashIp } from '@/lib/security';
import { describeExtraOpenings, groupOpeningHours } from '@/lib/opening-hours';

describe('botões de WhatsApp', () => {
  it('Agendar: abre o WhatsApp oficial do salão com a mensagem de agendamento pronta', () => {
    const url = new URL(scheduleLink());
    expect(url.origin + url.pathname).toBe('https://wa.me/5521996384647');
    expect(url.searchParams.get('text')).toBe(SCHEDULE_MESSAGE);
    expect(SCHEDULE_MESSAGE).toContain('agendar um horário');
  });
  it('Agendar este serviço: o nome entra na mensagem, com acentos e símbolos codificados', () => {
    for (const name of ['Mechas', 'Coloração & Mechas', 'Design de sobrancelhas "premium"']) {
      const text = new URL(scheduleServiceLink(name)).searchParams.get('text')!;
      expect(text).toBe(scheduleServiceMessage(name));
      expect(text).toContain(`o serviço ${name} no Rosa Beauty Concept`);
    }
  });
  it('geral: número oficial e mensagem exata, codificada', () => {
    const url = new URL(generalInquiryLink());
    expect(url.origin + url.pathname).toBe('https://wa.me/5521996384647');
    expect(url.searchParams.get('text')).toBe(GENERAL_INQUIRY_MESSAGE);
    expect(GENERAL_INQUIRY_MESSAGE).toBe(
      'Olá! Tudo bem? Gostaria de conhecer melhor os serviços oferecidos pelo Rosa Beauty Concept. Poderiam, por gentileza, me informar quais serviços estão disponíveis, seus valores e os detalhes dos procedimentos? Agradeço desde já!');
    expect(generalInquiryLink()).toContain(encodeURIComponent('Olá! Tudo bem?'));
  });
  it('por serviço: o nome entra dinamicamente, mesmo com acentos e símbolos', () => {
    for (const name of ['Escova', 'Coloração & Mechas', 'Mega Hair 100% natural', 'Design de sobrancelhas "premium"']) {
      const url = new URL(serviceInquiryLink(name));
      const text = url.searchParams.get('text')!;
      expect(text).toBe(
        `Olá! Tudo bem? Tenho interesse no serviço ${name} oferecido pelo Rosa Beauty Concept. Poderiam, por gentileza, me informar o valor, os detalhes do procedimento e a disponibilidade para agendamento? Agradeço desde já!`);
      expect(text).toBe(serviceInquiryMessage(name));
    }
  });
  it('não vaza caracteres sem codificar na URL', () => {
    const link = buildWhatsAppLink('a b&c=d#e?');
    expect(link).toBe('https://wa.me/5521996384647?text=a%20b%26c%3Dd%23e%3F');
  });
});

describe('datas', () => {
  it('formata em português sem depender do fuso do navegador', () => {
    expect(formatLocalDateTime('2026-12-05', '09:30')).toBe('sábado, 05/12/2026 às 09:30');
  });
  it('converte instante para o horário de Brasília', () => {
    expect(toLocalParts('2026-12-05T12:30:00Z')).toEqual({ date: '2026-12-05', time: '09:30' });
    expect(toLocalParts('2026-12-06T02:00:00Z')).toEqual({ date: '2026-12-05', time: '23:00' });
  });
});

describe('segurança', () => {
  it('hashIp é estável, depende do segredo e não revela o valor', () => {
    const h = hashIp('200.10.10.1', 'segredo');
    expect(h).toHaveLength(64);
    expect(h).toBe(hashIp('200.10.10.1', 'segredo'));
    expect(h).not.toBe(hashIp('200.10.10.1', 'outro'));
    expect(h).not.toContain('200');
  });
});

describe('horário de funcionamento público', () => {
  const weekly = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, is_open: weekday >= 2, open_time: '08:00:00', close_time: '18:00:00' }));
  const decMondays = ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'].map((day) => ({ day, is_open: true }));

  it('agrupa terça a sábado', () => {
    expect(groupOpeningHours(weekly)).toEqual([{ label: 'Terça a sábado', hours: '08:00 às 18:00' }]);
  });
  it('todas as segundas de dezembro → frase curta', () => {
    expect(describeExtraOpenings(decMondays, weekly, '2026-12-02')).toEqual(['Em dezembro, também abrimos às segundas.']);
  });
  it('só algumas datas → lista os dias; mês passado não aparece; dia já aberto na semana é ignorado', () => {
    expect(describeExtraOpenings(decMondays.slice(0, 2), weekly, '2026-12-02')).toEqual(['Abrimos também nas segundas, dias 7 e 14 de dezembro.']);
    expect(describeExtraOpenings(decMondays, weekly, '2027-01-05')).toEqual([]);
    expect(describeExtraOpenings([{ day: '2026-12-15', is_open: true }], weekly, '2026-12-02')).toEqual([]);
  });
});

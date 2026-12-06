import { SALON } from './salon';

const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

/** "2026-12-05" + "09:30" → "sábado, 05/12/2026 às 09:30" (sem depender do fuso do navegador). */
export function formatLocalDateTime(localDate: string, localTime: string): string {
  const [y, m, d] = localDate.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${WEEKDAYS[dow]}, ${dd}/${mm}/${y} às ${localTime}`;
}

export function toLocalParts(iso: string, tz: string = SALON.timezone): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

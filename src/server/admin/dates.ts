/**
 * Datas e horários no fuso do salão (America/Sao_Paulo). Funções puras (sem server-only):
 * trabalham com strings "YYYY-MM-DD" e "HH:MM", nunca com o fuso do servidor ou do navegador.
 */
import { SALON } from '@/lib/salon';
import { toLocalParts } from '@/lib/datetime';

export const TZ = SALON.timezone;

export const WEEKDAY_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const WEEKDAY_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const MONTH_NAMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidDate(s: string | undefined | null): s is string {
  if (!s || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fmt = (t: Date) =>
  `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;

export const todayLocal = () => toLocalParts(new Date().toISOString(), TZ).date;
export const nowLocalTime = () => toLocalParts(new Date().toISOString(), TZ).time;

export function addDays(date: string, n: number): string {
  const t = parse(date);
  t.setUTCDate(t.getUTCDate() + n);
  return fmt(t);
}
export const weekdayOf = (date: string): number => parse(date).getUTCDay();
export const startOfWeek = (date: string) => addDays(date, -weekdayOf(date));
export const startOfMonth = (date: string) => `${date.slice(0, 7)}-01`;
export function addMonths(date: string, n: number): string {
  const t = parse(startOfMonth(date));
  t.setUTCMonth(t.getUTCMonth() + n);
  return fmt(t);
}
export const daysInMonth = (date: string): number => {
  const t = parse(startOfMonth(date));
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
};

/** "2026-12-05" → "05/12/2026" */
export const fmtDateBR = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
/** "2026-12-05" → "sáb, 05/12" */
export const fmtDayShort = (date: string) => `${WEEKDAY_SHORT[weekdayOf(date)]}, ${date.slice(8, 10)}/${date.slice(5, 7)}`;
/** "2026-12-05" → "sábado, 5 de dezembro de 2026" */
export const fmtDateLong = (date: string) =>
  `${WEEKDAY_NAMES[weekdayOf(date)]}, ${Number(date.slice(8, 10))} de ${MONTH_NAMES[Number(date.slice(5, 7)) - 1]} de ${date.slice(0, 4)}`;
export const fmtMonthTitle = (date: string) => `${MONTH_NAMES[Number(date.slice(5, 7)) - 1]} de ${date.slice(0, 4)}`;

/** Converte data+hora de Brasília (ou do fuso do salão) em instante UTC ISO. */
export function zonedToUtcIso(date: string, time: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wanted = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const p = toLocalParts(new Date(guess).toISOString(), TZ);
    const [py, pm, pd] = p.date.split('-').map(Number);
    const [ph, pmin] = p.time.split(':').map(Number);
    const shown = Date.UTC(py, pm - 1, pd, ph, pmin);
    guess -= shown - wanted;
  }
  return new Date(guess).toISOString();
}

export const isoToLocal = (iso: string) => toLocalParts(iso, TZ);
export const isoToDateTimeBR = (iso: string) => {
  const p = isoToLocal(iso);
  return `${fmtDateBR(p.date)} às ${p.time}`;
};
export const timeToMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
/** Postgres devolve "08:00:00": corta para "08:00". */
export const hhmm = (t: string | null | undefined) => (t ? t.slice(0, 5) : '');

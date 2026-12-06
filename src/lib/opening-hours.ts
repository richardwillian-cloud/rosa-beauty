/** Regras puras de exibição do horário de funcionamento (sem acesso a banco; testáveis). */
const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
/** Ordem de exibição: segunda a domingo. */
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export type HoursGroup = { label: string; hours: string };

const hhmm = (t: string) => t.slice(0, 5);

/** Agrupa dias consecutivos com o mesmo horário: "Segunda a sexta · 08:00 às 18:00". */
export function groupOpeningHours(rows: { weekday: number; is_open: boolean; open_time: string; close_time: string }[]): HoursGroup[] {
  const byDay = new Map(rows.map((r) => [r.weekday, r]));
  const groups: { days: number[]; hours: string }[] = [];
  for (const wd of DISPLAY_ORDER) {
    const r = byDay.get(wd);
    if (!r?.is_open) continue;
    const hours = `${hhmm(r.open_time)} às ${hhmm(r.close_time)}`;
    const last = groups[groups.length - 1];
    const prevWd = last ? last.days[last.days.length - 1] : null;
    const consecutive = prevWd !== null && DISPLAY_ORDER.indexOf(prevWd) === DISPLAY_ORDER.indexOf(wd) - 1;
    if (last && last.hours === hours && consecutive) last.days.push(wd);
    else groups.push({ days: [wd], hours });
  }
  return groups.map(({ days, hours }) => {
    const first = DAY_NAMES[days[0]];
    const lastName = DAY_NAMES[days[days.length - 1]];
    const label =
      days.length === 1 ? first : days.length === 2 ? `${first} e ${lastName.toLowerCase()}` : `${first} a ${lastName.toLowerCase()}`;
    return { label, hours };
  });
}

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/**
 * Exceções em que o salão abre num dia da semana que normalmente é folga (ex.: segundas de dezembro).
 * Devolve frases como "Em dezembro, também abrimos às segundas." Só mostra meses que ainda não acabaram.
 */
export function describeExtraOpenings(
  specials: { day: string; is_open: boolean }[],
  weekly: { weekday: number; is_open: boolean }[],
  today: string,
): string[] {
  const closedWeekdays = new Set(weekly.filter((w) => !w.is_open).map((w) => w.weekday));
  const groups = new Map<string, { year: number; month: number; weekday: number; days: number[] }>();
  for (const sp of specials) {
    if (!sp.is_open) continue;
    const [y, m, d] = sp.day.split("-").map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (!closedWeekdays.has(weekday)) continue;
    const key = `${y}-${m}-${weekday}`;
    const g = groups.get(key) ?? { year: y, month: m, weekday, days: [] };
    g.days.push(d);
    groups.set(key, g);
  }
  const out: string[] = [];
  for (const g of [...groups.values()].sort((a, b) => a.year - b.year || a.month - b.month || a.weekday - b.weekday)) {
    const lastDay = new Date(Date.UTC(g.year, g.month, 0)).getUTCDate();
    const monthEnd = `${g.year}-${String(g.month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    if (monthEnd < today) continue; // mês já passou
    let total = 0;
    for (let d = 1; d <= lastDay; d++) if (new Date(Date.UTC(g.year, g.month - 1, d)).getUTCDay() === g.weekday) total++;
    const plural = `${DAY_NAMES[g.weekday].toLowerCase()}s`;
    const month = MONTHS[g.month - 1];
    if (g.days.length === total) {
      out.push(`Em ${month}, também abrimos às ${plural}.`);
    } else {
      const days = [...g.days].sort((a, b) => a - b);
      const list = days.length > 1 ? `${days.slice(0, -1).join(", ")} e ${days[days.length - 1]}` : String(days[0]);
      out.push(`Abrimos também nas ${plural}, dias ${list} de ${month}.`);
    }
  }
  return out;
}


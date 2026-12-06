import type { Metadata } from 'next';
import { CheckField, Field, Flash, Notice, PageHeader, Panel, Pill, Section, TableWrap, field, td, th, type SP } from '@/components/admin/ui';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { requireAdmin } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';
import { unwrap } from '@/server/admin/action';
import { WEEKDAY_NAMES, fmtDateBR, fmtDayShort, hhmm, todayLocal } from '@/server/admin/dates';
import { deleteSpecialDayAction, saveSpecialDayAction, saveWeekAction } from './actions';

export const metadata: Metadata = { title: 'Funcionamento' };

/** Segunda a domingo na tela; weekday do banco: 0 = domingo. */
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function FuncionamentoPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = serviceClient();
  const today = todayLocal();

  const [hoursRes, specialRes] = await Promise.all([
    db.from('opening_hours').select('weekday, is_open, open_time, close_time'),
    db.from('special_hours').select('day, is_open, open_time, close_time, note').gte('day', today).order('day'),
  ]);

  const hours = unwrap(hoursRes) ?? [];
  const specials = unwrap(specialRes) ?? [];

  const byDay = new Map(hours.map((h) => [h.weekday as number, h]));
  const openCount = hours.filter((h) => h.is_open).length;

  return (
    <>
      <PageHeader
        title="Funcionamento"
        intro="Dias e horários em que o salão atende. É o que aparece no site, na página Contato. O agendamento em si é combinado pelo WhatsApp. Horários no fuso de Brasília."
      />
      <Flash sp={sp} />

      {openCount === 0 ? (
        <Notice title="Todos os dias estão fechados">
          Marque os dias de atendimento abaixo e salve. Enquanto nenhum dia estiver aberto, o site mostra apenas &ldquo;Atendimento das 08:00 às 18:00 — confirme os dias pelo WhatsApp&rdquo;.
        </Notice>
      ) : null}

      <Section
        title="Dias e horários da semana"
        intro="Marque os dias em que o salão abre e informe o horário de abertura e de fechamento. Padrão: 08:00 às 18:00."
      >
        <form action={saveWeekAction}>
          <Panel className="divide-y divide-line/70 py-1 sm:py-2">
            {DISPLAY_ORDER.map((wd) => {
              const h = byDay.get(wd);
              return (
                <div key={wd} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
                  <div className="w-full sm:w-48">
                    <CheckField name={`open_${wd}`} label={<span className="font-medium">{cap(WEEKDAY_NAMES[wd])}</span>} defaultChecked={h?.is_open ?? false} />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`from_${wd}`}>Abre às ({WEEKDAY_NAMES[wd]})</label>
                    <input id={`from_${wd}`} type="time" name={`from_${wd}`} defaultValue={hhmm(h?.open_time) || '08:00'} className={`${field} w-32`} />
                    <span className="text-sm text-ink-soft">até</span>
                    <label className="sr-only" htmlFor={`to_${wd}`}>Fecha às ({WEEKDAY_NAMES[wd]})</label>
                    <input id={`to_${wd}`} type="time" name={`to_${wd}`} defaultValue={hhmm(h?.close_time) || '18:00'} className={`${field} w-32`} />
                  </div>
                </div>
              );
            })}
          </Panel>
          <div className="mt-4"><SubmitButton>Salvar dias e horários</SubmitButton></div>
        </form>
      </Section>

      <Section
        title="Horário especial por data"
        intro="Muda o horário de um dia específico: abrir numa folga (por exemplo, as segundas de dezembro), fechar num feriado ou reduzir o horário. Vale no lugar do horário normal da semana."
      >
        {specials.length === 0 ? (
          <p className="mb-4 text-sm text-ink-soft">Nenhum horário especial futuro.</p>
        ) : (
          <div className="mb-4">
            <TableWrap label="Horários especiais">
              <thead>
                <tr><th className={th}>Data</th><th className={th}>Situação</th><th className={th}>Observação</th><th className={th}><span className="sr-only">Ações</span></th></tr>
              </thead>
              <tbody>
                {specials.map((s) => (
                  <tr key={s.day}>
                    <td className={td}>{fmtDayShort(s.day)} <span className="text-ink-soft">({fmtDateBR(s.day)})</span></td>
                    <td className={td}>
                      {s.is_open ? <Pill tone="ok">Aberto {hhmm(s.open_time)} às {hhmm(s.close_time)}</Pill> : <Pill tone="bad">Fechado</Pill>}
                    </td>
                    <td className={td}>{s.note ?? <span className="text-ink-soft">—</span>}</td>
                    <td className={`${td} text-right`}>
                      <form action={deleteSpecialDayAction}>
                        <input type="hidden" name="day" value={s.day} />
                        <SubmitButton variant="danger" small confirm="Remover este horário especial? Volta a valer o horário normal da semana." pendingText="Removendo…">Remover</SubmitButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </div>
        )}
        <Panel>
          <form action={saveSpecialDayAction} className="space-y-4">
            <h3 className="font-serif text-xl">Definir horário especial</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Data"><input type="date" name="day" required min={today} className={field} /></Field>
              <Field label="Nesse dia o salão">
                <select name="mode" required defaultValue="open" className={field}>
                  <option value="open">Abre em horário especial</option>
                  <option value="closed">Fica fechado</option>
                </select>
              </Field>
              <Field label="Abre às" hint="Só vale se o salão abrir nesse dia."><input type="time" name="open" defaultValue="08:00" className={field} /></Field>
              <Field label="Fecha às"><input type="time" name="close" defaultValue="14:00" className={field} /></Field>
            </div>
            <Field label="Observação (opcional)"><input name="note" maxLength={120} className={field} /></Field>
            <SubmitButton pendingText="Salvando…">Salvar horário especial</SubmitButton>
          </form>
        </Panel>
      </Section>
    </>
  );
}

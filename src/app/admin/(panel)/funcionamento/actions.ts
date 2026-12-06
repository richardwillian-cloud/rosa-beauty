'use server';

import { z } from 'zod';
import { serviceClient } from '@/server/supabase';
import { requireAdmin } from '@/server/admin/guard';
import {
  UserError, dateField, optText, parseForm, runAction, timeField, unwrap,
} from '@/server/admin/action';
import { isValidDate, timeToMinutes } from '@/server/admin/dates';

const BACK = '/admin/funcionamento';

/** Dias da semana e horários de abertura (padrão 08:00–18:00). Aparece no site. */
export async function saveWeekAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const rows = [];
    const asTime = (v: FormDataEntryValue | null) => {
      const p = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).safeParse(v);
      return p.success ? p.data : null;
    };
    for (let weekday = 0; weekday < 7; weekday++) {
      const isOpen = fd.get(`open_${weekday}`) === 'on';
      const open = asTime(fd.get(`from_${weekday}`));
      const close = asTime(fd.get(`to_${weekday}`));
      if (isOpen && (!open || !close)) throw new UserError('Informe o horário de abertura e de fechamento dos dias abertos.');
      if (isOpen && timeToMinutes(close!) <= timeToMinutes(open!)) {
        throw new UserError('O horário de fechamento precisa ser depois do de abertura.');
      }
      // Dia fechado preserva horários só se forem válidos; senão volta ao padrão 08:00–18:00.
      const valid = !!open && !!close && timeToMinutes(close) > timeToMinutes(open);
      rows.push({ weekday, is_open: isOpen, open_time: valid ? open : '08:00', close_time: valid ? close : '18:00' });
    }
    unwrap(await serviceClient().from('opening_hours').upsert(rows, { onConflict: 'weekday' }));
    return 'Dias e horários de funcionamento salvos.';
  });
}

const specialSchema = z.object({
  day: dateField('Data'),
  mode: z.enum(['closed', 'open'], { error: 'Escolha se o salão abre ou fecha nesse dia.' }),
  open: z.string().optional(),
  close: z.string().optional(),
  note: optText('Observação', 120),
});

export async function saveSpecialDayAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const v = parseForm(specialSchema, fd);
    if (!isValidDate(v.day)) throw new UserError('Data inválida.');
    let row;
    if (v.mode === 'open') {
      const open = timeField('Abre às').parse(v.open ?? '');
      const close = timeField('Fecha às').parse(v.close ?? '');
      if (timeToMinutes(close) <= timeToMinutes(open)) throw new UserError('O horário de fechamento precisa ser depois do de abertura.');
      row = { day: v.day, is_open: true, open_time: open, close_time: close, note: v.note };
    } else {
      row = { day: v.day, is_open: false, open_time: null, close_time: null, note: v.note };
    }
    unwrap(await serviceClient().from('special_hours').upsert(row, { onConflict: 'day' }));
    return 'Horário especial salvo. Ele vale no lugar do horário normal nessa data.';
  });
}

export async function deleteSpecialDayAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const { day } = parseForm(z.object({ day: dateField('Data') }), fd);
    unwrap(await serviceClient().from('special_hours').delete().eq('day', day));
    return 'Horário especial removido. Volta a valer o horário normal da semana.';
  });
}

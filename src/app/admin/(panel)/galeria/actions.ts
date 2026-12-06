'use server';

import { z } from 'zod';
import { UserError, checkbox, idField, intOr, optText, parseForm, runAction, text, unwrap } from '@/server/admin/action';
import { requireAdmin } from '@/server/admin/guard';
import { MEDIA_PATH_RE, removeMedia } from '@/server/admin/storage';
import { serviceClient } from '@/server/supabase';

const BACK = '/admin/galeria';
const GALLERY_CATEGORIES = [
  ['cabelos', 'Cabelos'], ['loiros', 'Loiros'], ['transformacoes', 'Transformações'],
  ['mega-hair', 'Mega hair'], ['maquiagem', 'Maquiagem'], ['unhas', 'Unhas'], ['outros', 'Outros serviços'],
] as const;
const category = z.enum(GALLERY_CATEGORIES.map((c) => c[0]) as [string, ...string[]], { error: 'Escolha uma categoria.' });

const fields = {
  category,
  title: optText('Título', 80),
  alt_text: text('o texto alternativo (descreva a foto para quem não a enxerga)', 250),
  sort_order: intOr('Ordem', -9999, 9999, 0),
  active: checkbox,
};

const addSchema = z.object({
  ...fields,
  image_path: z.string().refine((v) => MEDIA_PATH_RE.test(v) && v.startsWith('galeria/'), 'Envie a foto antes de salvar.'),
});

export async function addGalleryItemAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const v = parseForm(addSchema, fd);
    unwrap(await serviceClient().from('gallery_items').insert({
      category: v.category, title: v.title, alt_text: v.alt_text, image_path: v.image_path, sort_order: v.sort_order, active: v.active,
    }));
    return 'Foto adicionada à galeria.';
  });
}

export async function updateGalleryItemAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const v = parseForm(z.object({ id: idField, ...fields }), fd);
    unwrap(await serviceClient().from('gallery_items').update({
      category: v.category, title: v.title, alt_text: v.alt_text, sort_order: v.sort_order, active: v.active,
    }).eq('id', v.id));
    return 'Foto atualizada.';
  });
}

export async function deleteGalleryItemAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(BACK, async () => {
    const { id } = parseForm(z.object({ id: idField }), fd);
    const db = serviceClient();
    const row = unwrap(await db.from('gallery_items').select('image_path').eq('id', id).maybeSingle()) as { image_path: string } | null;
    if (!row) throw new UserError('Foto não encontrada. Ela pode já ter sido removida.');
    unwrap(await db.from('gallery_items').delete().eq('id', id));
    await removeMedia(row.image_path);
    return 'Foto removida da galeria.';
  });
}

'use server';

import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { serviceClient } from '@/server/supabase';
import { requireAdmin } from '@/server/admin/guard';
import {
  UserError, checkbox, idField, intOr, optText, parseForm, runAction, slugify, text, unwrap,
} from '@/server/admin/action';
import { MEDIA_PATH_RE, removeMedia } from '@/server/admin/storage';

const LIST = '/admin/servicos';
const maybeId = (v: FormDataEntryValue | null): string | null => {
  const p = idField.safeParse(v);
  return p.success ? p.data : null;
};
const suffix = () => randomBytes(2).toString('hex');

const serviceSchema = z.object({
  name: text('o nome do serviço', 80),
  category_id: z.union([z.literal(''), idField]).optional().transform((v) => v || null),
  description: optText('Descrição', 1000),
  active: checkbox,
  sort_order: intOr('Ordem', -9999, 9999, 0),
  photo_path: z.string().optional().transform((v) => v ?? '')
    .refine((v) => v === '' || (MEDIA_PATH_RE.test(v) && v.startsWith('servicos/')), 'Foto inválida. Envie a imagem novamente.'),
});

/** Cria ou edita um serviço (id vazio = novo). Serviços não têm preço no site: valores só pelo WhatsApp. */
export async function saveServiceAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = maybeId(fd.get('id'));
  const back = id ? `${LIST}/${id}` : `${LIST}/novo`;
  return runAction(back, async () => {
    const v = parseForm(serviceSchema, fd);
    const db = serviceClient();

    let before: { photo_path: string | null } | null = null;
    if (id) {
      before = unwrap(await db.from('services').select('photo_path').eq('id', id).maybeSingle());
      if (!before) throw new UserError('Serviço não encontrado. Ele pode ter sido excluído.');
    }

    const row = {
      category_id: v.category_id,
      name: v.name,
      description: v.description,
      photo_path: v.photo_path || null,
      active: v.active,
      sort_order: v.sort_order,
    };

    if (id) {
      unwrap(await db.from('services').update(row).eq('id', id));
    } else {
      const base = slugify(v.name).slice(0, 50);
      let slug = base;
      let created = false;
      for (let i = 0; i < 5 && !created; i++) {
        const res = await db.from('services').insert({ ...row, slug }).select('id').single();
        if (res.error?.code === '23505') { slug = `${base}-${suffix()}`; continue; }
        unwrap(res);
        created = true;
      }
      if (!created) throw new UserError('Não foi possível gerar um endereço único para o serviço. Tente outro nome.');
    }

    if (before?.photo_path && before.photo_path !== (v.photo_path || null)) await removeMedia(before.photo_path);
    return { message: id ? 'Serviço atualizado.' : 'Serviço criado.', to: LIST };
  });
}

/** “Remover” do site = desativar (o cadastro continua guardado). */
export async function setServiceActiveAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(LIST, async () => {
    const { id, active } = parseForm(z.object({ id: idField, active: z.enum(['0', '1']) }), fd);
    unwrap(await serviceClient().from('services').update({ active: active === '1' }).eq('id', id));
    return active === '1' ? 'Serviço ativado: volta a aparecer no site.' : 'Serviço desativado: não aparece mais no site.';
  });
}

/** Exclusão definitiva. */
export async function deleteServiceAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(LIST, async () => {
    const { id } = parseForm(z.object({ id: idField }), fd);
    const db = serviceClient();
    const svc = unwrap(await db.from('services').select('photo_path').eq('id', id).maybeSingle()) as { photo_path: string | null } | null;
    if (!svc) throw new UserError('Serviço não encontrado.');
    unwrap(await db.from('services').delete().eq('id', id));
    await removeMedia(svc.photo_path);
    return 'Serviço excluído definitivamente.';
  });
}

const categorySchema = z.object({
  name: text('o nome da categoria', 60),
  sort_order: intOr('Ordem', -9999, 9999, 0),
  active: checkbox,
});

export async function saveCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = maybeId(fd.get('id'));
  return runAction(LIST, async () => {
    const v = parseForm(categorySchema, fd);
    const db = serviceClient();
    if (id) {
      unwrap(await db.from('categories').update(v).eq('id', id));
      return 'Categoria atualizada.';
    }
    const base = slugify(v.name).slice(0, 50);
    let slug = base;
    for (let i = 0; i < 5; i++) {
      const res = await db.from('categories').insert({ ...v, slug }).select('id').single();
      if (res.error?.code === '23505') { slug = `${base}-${suffix()}`; continue; }
      unwrap(res);
      return 'Categoria criada.';
    }
    throw new UserError('Não foi possível gerar um endereço único para a categoria. Tente outro nome.');
  });
}

export async function deleteCategoryAction(fd: FormData): Promise<void> {
  await requireAdmin();
  return runAction(LIST, async () => {
    const { id } = parseForm(z.object({ id: idField }), fd);
    const db = serviceClient();
    const used = unwrap(await db.from('services').select('id').eq('category_id', id).limit(1)) ?? [];
    if (used.length > 0) {
      throw new UserError('Esta categoria ainda tem serviços. Mude os serviços de categoria ou desative a categoria em vez de excluir.');
    }
    unwrap(await db.from('categories').delete().eq('id', id));
    return 'Categoria excluída.';
  });
}

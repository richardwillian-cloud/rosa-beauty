'use server';

import { z } from 'zod';
import { UserError, checkbox, idField, parseForm, runAction, text, unwrap } from '@/server/admin/action';
import { requireOwner } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';

const BACK = '/admin/equipe';

const createSchema = z.object({
  display_name: text('o nome', 60),
  email: z.string().trim().toLowerCase().pipe(z.email('E-mail inválido.')),
  password: z.string().min(10, 'A senha precisa ter ao menos 10 caracteres.').max(72, 'Senha muito longa.'),
  role: z.enum(['owner', 'staff'], { error: 'Escolha o perfil.' }),
});

/** Cria o acesso no Supabase Auth e vincula ao painel. Só a proprietária pode. */
export async function createAdminAction(fd: FormData): Promise<void> {
  await requireOwner();
  return runAction(BACK, async () => {
    const v = parseForm(createSchema, fd);
    const db = serviceClient();
    const { data, error } = await db.auth.admin.createUser({ email: v.email, password: v.password, email_confirm: true });
    if (error || !data.user) {
      if (error?.message.toLowerCase().includes('already')) throw new UserError('Já existe uma conta com esse e-mail.');
      throw new UserError('Não foi possível criar o acesso. Confira os dados e tente novamente.');
    }
    const ins = await db.from('admin_users').insert({ user_id: data.user.id, role: v.role, display_name: v.display_name });
    if (ins.error) {
      await db.auth.admin.deleteUser(data.user.id); // não deixa conta órfã
      throw new UserError('Não foi possível vincular o acesso ao painel.');
    }
    return `Acesso criado para ${v.display_name}. Combine a senha com ela pessoalmente; ela pode ser trocada depois.`;
  });
}

export async function setAdminActiveAction(fd: FormData): Promise<void> {
  const me = await requireOwner();
  return runAction(BACK, async () => {
    const v = parseForm(z.object({ user_id: idField, active: checkbox }), fd);
    if (v.user_id === me.id) throw new UserError('Você não pode desativar o seu próprio acesso.');
    const db = serviceClient();
    if (!v.active) {
      // Nunca deixa o painel sem nenhuma proprietária ativa.
      const owners = unwrap(await db.from('admin_users').select('user_id').eq('role', 'owner').eq('active', true)) ?? [];
      const target = unwrap(await db.from('admin_users').select('role').eq('user_id', v.user_id).maybeSingle()) as { role: string } | null;
      if (target?.role === 'owner' && owners.length <= 1) throw new UserError('É preciso manter ao menos uma proprietária ativa.');
    }
    unwrap(await db.from('admin_users').update({ active: v.active }).eq('user_id', v.user_id));
    return v.active ? 'Acesso reativado.' : 'Acesso desativado. A pessoa não consegue mais entrar no painel.';
  });
}

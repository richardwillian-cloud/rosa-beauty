'use server';

import { headers } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';
import { z } from 'zod';
import { env } from '@/server/env';
import { hashIp } from '@/lib/security';
import { adminAuthClient, serviceClient } from '@/server/supabase';
import { requireAdmin } from '@/server/admin/guard';
import { withFlash } from '@/server/admin/action';

const GENERIC = 'E-mail ou senha incorretos.';
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
  password: z.string().min(1).max(200),
});

/** Limite de tentativas por IP e por e-mail (melhor esforço: se o limitador falhar, o login segue). */
async function allowAttempt(email: string): Promise<boolean> {
  try {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || h.get('x-real-ip') || 'desconhecido';
    const sb = serviceClient();
    const [byIp, byMail] = await Promise.all([
      sb.rpc('app_rate_limit', { p_key: `admin-login:ip:${hashIp(ip, env.appSecret)}`, p_max: 15, p_window_seconds: 600 }),
      sb.rpc('app_rate_limit', { p_key: `admin-login:mail:${hashIp(email, env.appSecret)}`, p_max: 8, p_window_seconds: 600 }),
    ]);
    return byIp.data !== false && byMail.data !== false;
  } catch (e) {
    console.error('[admin/login] rate limit', e);
    return true;
  }
}

export async function loginAction(formData: FormData): Promise<void> {
  const fail = (msg: string): never => redirect(withFlash('/admin/login', 'erro', msg));
  try {
    const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
    if (!parsed.success) return fail(GENERIC);
    if (!(await allowAttempt(parsed.data.email))) {
      return fail('Muitas tentativas. Aguarde alguns minutos e tente de novo.');
    }
    const auth = await adminAuthClient();
    const { data, error } = await auth.auth.signInWithPassword(parsed.data);
    if (error || !data.user) return fail(GENERIC);

    const { data: row } = await serviceClient().from('admin_users')
      .select('active').eq('user_id', data.user.id).maybeSingle();
    if (!row?.active) {
      await auth.auth.signOut();
      return fail(GENERIC);
    }
  } catch (e) {
    unstable_rethrow(e);
    console.error('[admin/login]', e);
    return fail('Não foi possível entrar agora. Tente novamente em instantes.');
  }
  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  await requireAdmin();
  const auth = await adminAuthClient();
  await auth.auth.signOut();
  redirect(withFlash('/admin/login', 'ok', 'Você saiu do painel.'));
}

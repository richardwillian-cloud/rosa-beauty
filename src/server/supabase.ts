import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { env } from './env';

let service: SupabaseClient | null = null;

/** Acesso total ao banco. NUNCA importar em componente cliente. */
export function serviceClient(): SupabaseClient {
  service ??= createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return service;
}

/** Cliente com a sessão da administradora (cookies), respeitando RLS. */
export async function adminAuthClient() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Server Component */ }
      },
    },
  });
}

/** Retorna a administradora logada ou null. Usa getUser(): valida o token no Supabase. */
export async function currentAdmin(): Promise<{ id: string; role: 'owner' | 'staff'; name: string } | null> {
  const client = await adminAuthClient();
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await serviceClient()
    .from('admin_users').select('role, display_name, active').eq('user_id', data.user.id).maybeSingle();
  if (!row || !row.active) return null;
  return { id: data.user.id, role: row.role, name: row.display_name };
}

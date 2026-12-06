import { currentAdmin } from '@/server/supabase';

export const dynamic = 'force-dynamic';

/**
 * Mantém a sessão da administradora renovada. Em Server Components os cookies não podem ser
 * regravados; aqui (Route Handler) podem. O painel chama esta rota periodicamente.
 */
export async function POST(req: Request) {
  try {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    if (!origin || !host || new URL(origin).host !== host) return new Response(null, { status: 403 });
  } catch {
    return new Response(null, { status: 403 });
  }
  // Exige administradora ATIVA (não apenas um usuário qualquer do Supabase Auth).
  const admin = await currentAdmin();
  return new Response(null, { status: admin ? 204 : 401, headers: { 'Cache-Control': 'no-store' } });
}

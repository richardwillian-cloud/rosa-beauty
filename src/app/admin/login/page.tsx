import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentAdmin } from '@/server/supabase';
import { Flash, type SP } from '@/components/admin/ui';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { field, label } from '@/components/admin/ui';
import { loginAction } from '../auth-actions';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  let configured = true;
  try {
    if (await currentAdmin()) redirect('/admin');
  } catch (e) {
    // redirect() lança um sinal interno do Next: deixa passar.
    if (e instanceof Error && 'digest' in e && String((e as { digest?: unknown }).digest).startsWith('NEXT_REDIRECT')) throw e;
    configured = false;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-blush/30 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-4xl leading-tight text-ink">Rosa Beauty Concept</p>
          <p className="mt-1 text-[0.95rem] text-ink-soft">Painel de gestão do salão</p>
        </div>
        <div className="rounded-2xl border border-line bg-cream p-6 shadow-soft sm:p-7">
          <h1 className="mb-5 font-serif text-2xl">Entrar</h1>
          <Flash sp={sp} />
          {!configured ? (
            <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
              O painel ainda não está conectado ao banco de dados (variáveis do Supabase ausentes). Veja docs/supabase.md.
            </p>
          ) : null}
          <form action={loginAction} className="space-y-4">
            <div>
              <label htmlFor="email" className={label}>E-mail</label>
              <input id="email" name="email" type="email" required autoComplete="username" maxLength={200} className={field} />
            </div>
            <div>
              <label htmlFor="password" className={label}>Senha</label>
              <input id="password" name="password" type="password" required autoComplete="current-password" maxLength={200} className={field} />
            </div>
            <SubmitButton pendingText="Entrando…" className="w-full">Entrar</SubmitButton>
          </form>
        </div>
        <p className="mt-5 text-center text-sm text-ink-soft">
          Esqueceu a senha? Peça a uma proprietária para criar um novo acesso.
        </p>
      </div>
    </main>
  );
}

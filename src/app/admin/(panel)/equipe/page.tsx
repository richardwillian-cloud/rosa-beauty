import type { Metadata } from 'next';
import { Empty, Field, Flash, Panel, Pill, Section, TableWrap, field, td, th, type SP } from '@/components/admin/ui';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { PageHeader } from '@/components/admin/ui';
import { unwrap } from '@/server/admin/action';
import { fmtDateBR, isoToLocal } from '@/server/admin/dates';
import { requireOwner } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';
import { createAdminAction, setAdminActiveAction } from './actions';

export const metadata: Metadata = { title: 'Equipe' };

type Row = { user_id: string; role: 'owner' | 'staff'; display_name: string; active: boolean; created_at: string };

export default async function EquipePage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireOwner();
  const sp = await searchParams;
  const db = serviceClient();
  const rows = (unwrap(await db.from('admin_users').select('user_id, role, display_name, active, created_at').order('created_at')) ?? []) as Row[];
  const emails = new Map<string, string>();
  const { data } = await db.auth.admin.listUsers({ perPage: 200 });
  for (const u of data?.users ?? []) emails.set(u.id, u.email ?? '');

  return (
    <>
      <PageHeader title="Equipe" intro="Quem pode entrar no painel. Proprietárias também gerenciam esta lista de acessos; a recepção cuida de serviços, galeria e funcionamento." />
      <Flash sp={sp} />

      <Section title="Pessoas com acesso">
        {rows.length === 0 ? <Empty title="Nenhum acesso cadastrado" /> : (
          <TableWrap label="Equipe">
            <table className="w-full min-w-[34rem] border-collapse text-left text-[0.9rem]">
              <thead><tr><th className={th}>Nome</th><th className={th}>E-mail</th><th className={th}>Perfil</th><th className={th}>Situação</th><th className={th}><span className="sr-only">Ação</span></th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.user_id}>
                    <td className={`${td} font-medium`}>{r.display_name}{r.user_id === me.id ? ' (você)' : ''}<span className="block text-[0.8125rem] font-normal text-ink-soft">desde {fmtDateBR(isoToLocal(r.created_at).date)}</span></td>
                    <td className={td}>{emails.get(r.user_id) ?? '—'}</td>
                    <td className={td}>{r.role === 'owner' ? 'Proprietária' : 'Recepção'}</td>
                    <td className={td}><Pill tone={r.active ? 'ok' : 'bad'}>{r.active ? 'Ativo' : 'Desativado'}</Pill></td>
                    <td className={td}>
                      {r.user_id !== me.id ? (
                        <form action={setAdminActiveAction}>
                          <input type="hidden" name="user_id" value={r.user_id} />
                          {!r.active ? <input type="hidden" name="active" value="on" /> : null}
                          <SubmitButton small variant={r.active ? 'danger' : 'secondary'} confirm={r.active ? 'Desativar este acesso?' : undefined} pendingText="Salvando…">{r.active ? 'Desativar' : 'Reativar'}</SubmitButton>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Section>

      <div className="mt-10" />
      <Section title="Criar novo acesso">
        <Panel className="max-w-2xl p-5 sm:p-6">
          <form action={createAdminAction} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nome"><input name="display_name" required maxLength={60} className={field} /></Field>
              <Field label="Perfil">
                <select name="role" defaultValue="staff" className={field}>
                  <option value="staff">Recepção (serviços, galeria e funcionamento)</option>
                  <option value="owner">Proprietária (tudo, inclusive equipe)</option>
                </select>
              </Field>
            </div>
            <Field label="E-mail"><input type="email" name="email" required autoComplete="off" className={field} /></Field>
            <Field label="Senha inicial" hint="Mínimo de 10 caracteres. Entregue pessoalmente, nunca por mensagem.">
              <input type="password" name="password" required minLength={10} autoComplete="new-password" className={field} />
            </Field>
            <div><SubmitButton pendingText="Criando…">Criar acesso</SubmitButton></div>
          </form>
        </Panel>
      </Section>
    </>
  );
}

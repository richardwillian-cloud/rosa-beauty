import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckField, Empty, Field, Flash, PageHeader, Panel, Pill, Section, TableWrap, field, td, th, LinkButton, type SP } from '@/components/admin/ui';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { requireAdmin } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';
import { unwrap } from '@/server/admin/action';
import { deleteCategoryAction, saveCategoryAction, setServiceActiveAction } from './actions';

export const metadata: Metadata = { title: 'Serviços' };

type Svc = {
  id: string; category_id: string | null; name: string; active: boolean; sort_order: number;
};

export default async function ServicosPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = serviceClient();

  const [catRes, svcRes] = await Promise.all([
    db.from('categories').select('id, name, slug, sort_order, active').order('sort_order').order('name'),
    db.from('services').select('id, category_id, name, active, sort_order').order('sort_order').order('name'),
  ]);
  const categories = unwrap(catRes) ?? [];
  const services = (unwrap(svcRes) ?? []) as Svc[];

  const groups = [
    ...categories.map((c) => ({ key: c.id as string, title: c.name as string, inactive: !c.active, items: services.filter((s) => s.category_id === c.id) })),
    { key: 'none', title: 'Sem categoria', inactive: false, items: services.filter((s) => !s.category_id || !categories.some((c) => c.id === s.category_id)) },
  ].filter((g) => g.items.length > 0 || g.key !== 'none');

  return (
    <>
      <PageHeader
        title="Serviços"
        intro="O que o salão oferece. Os serviços aparecem no site sem preço: o botão leva a cliente ao WhatsApp para agendar ou consultar valores."
        actions={<LinkButton href="/admin/servicos/novo" variant="primary">Novo serviço</LinkButton>}
      />
      <Flash sp={sp} />

      {groups.map((g) => (
        <Section key={g.key} title={g.title} intro={g.inactive ? 'Categoria desativada: seus serviços não aparecem no site.' : undefined}>
          {g.items.length === 0 ? (
            <p className="text-sm text-ink-soft">Nenhum serviço nesta categoria.</p>
          ) : (
            <TableWrap label={`Serviços de ${g.title}`}>
              <thead>
                <tr>
                  <th className={th}>Serviço</th>
                  <th className={th}>Situação</th>
                  <th className={th}><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {g.items.map((s) => {
                  return (
                    <tr key={s.id} className={s.active ? '' : 'bg-ink/[0.03] text-ink-soft'}>
                      <td className={td}>
                        <Link href={`/admin/servicos/${s.id}`} className="font-medium text-plum underline-offset-4 hover:underline">{s.name}</Link>
                        
                      </td>
                      <td className={td}>{s.active ? <Pill tone="ok">No site</Pill> : <Pill tone="bad">Desativado</Pill>}</td>
                      <td className={td}>
                        <div className="flex flex-wrap justify-end gap-2">
                          <LinkButton href={`/admin/servicos/${s.id}`}>Editar</LinkButton>
                          <form action={setServiceActiveAction}>
                            <input type="hidden" name="id" value={s.id} />
                            <input type="hidden" name="active" value={s.active ? '0' : '1'} />
                            {s.active ? (
                              <SubmitButton variant="danger" confirm={`Desativar “${s.name}”? Ele deixa de aparecer no site.`} pendingText="…">Desativar</SubmitButton>
                            ) : (
                              <SubmitButton variant="secondary" pendingText="…">Ativar</SubmitButton>
                            )}
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </TableWrap>
          )}
        </Section>
      ))}

      {services.length === 0 ? (
        <Empty title="Nenhum serviço cadastrado" action={<LinkButton href="/admin/servicos/novo" variant="primary">Cadastrar o primeiro serviço</LinkButton>}>
          Cadastre os serviços do salão para exibi-los no site.
        </Empty>
      ) : null}

      <Section
        id="categorias"
        title="Categorias"
        intro="Agrupam os serviços no site. O endereço (slug) é gerado automaticamente a partir do nome. Uma categoria com serviços não pode ser excluída: desative-a."
      >
        <div className="space-y-3">
          {categories.map((c) => (
            <Panel key={c.id}>
              <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
                <form action={saveCategoryAction} className="flex flex-1 flex-wrap items-end gap-x-4 gap-y-3">
                  <input type="hidden" name="id" value={c.id} />
                  <Field label="Nome" className="min-w-48 flex-1"><input name="name" required maxLength={60} defaultValue={c.name} className={field} /></Field>
                  <Field label="Ordem" className="w-24"><input type="number" name="sort_order" defaultValue={c.sort_order} min={-9999} max={9999} className={field} inputMode="numeric" /></Field>
                  <CheckField name="active" label="Ativa" defaultChecked={c.active} />
                  <SubmitButton variant="secondary">Salvar</SubmitButton>
                </form>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <SubmitButton variant="danger" confirm={`Excluir a categoria “${c.name}”? Só é possível se ela não tiver serviços.`} pendingText="Excluindo…">Excluir</SubmitButton>
                </form>
              </div>
              <p className="mt-2 text-xs text-ink-soft">Endereço: {c.slug}</p>
            </Panel>
          ))}
          <Panel>
            <form action={saveCategoryAction} className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <Field label="Nova categoria" className="min-w-48 flex-1"><input name="name" required maxLength={60} placeholder="Ex.: Noivas" className={field} /></Field>
              <Field label="Ordem" className="w-24"><input type="number" name="sort_order" defaultValue={0} min={-9999} max={9999} className={field} inputMode="numeric" /></Field>
              <CheckField name="active" label="Ativa" defaultChecked />
              <SubmitButton pendingText="Criando…">Criar categoria</SubmitButton>
            </form>
          </Panel>
        </div>
      </Section>
    </>
  );
}

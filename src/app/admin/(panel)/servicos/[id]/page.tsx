import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { BackLink, CheckField, Field, Flash, PageHeader, Panel, Pill, field, type SP } from '@/components/admin/ui';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ImageField } from '@/components/admin/ImageField';
import { requireAdmin } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';
import { unwrap } from '@/server/admin/action';
import { mediaUrl } from '@/server/admin/storage';
import { deleteServiceAction, saveServiceAction } from '../actions';

export const metadata: Metadata = { title: 'Serviço' };

export default async function ServicoFormPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  await requireAdmin();
  const { id: rawId } = await params;
  const sp = await searchParams;
  const isNew = rawId === 'novo';
  if (!isNew && !z.uuid().safeParse(rawId).success) notFound();

  const db = serviceClient();
  const [catRes, svcRes] = await Promise.all([
    db.from('categories').select('id, name, active').order('sort_order').order('name'),
    isNew ? Promise.resolve(null) : db.from('services').select('id, category_id, name, slug, description, photo_path, active, sort_order').eq('id', rawId).maybeSingle(),
  ]);
  const categories = unwrap(catRes) ?? [];
  const svc = svcRes ? unwrap(svcRes) : null;
  if (!isNew && !svc) notFound();

  return (
    <>
      <BackLink href="/admin/servicos">← Voltar para serviços</BackLink>
      <PageHeader
        title={isNew ? 'Novo serviço' : svc!.name}
        intro={isNew ? 'Preencha os dados. O serviço aparece no site sem preço, com botões que levam ao WhatsApp.' : undefined}
        actions={svc ? (svc.active ? <Pill tone="ok">No site</Pill> : <Pill tone="bad">Desativado</Pill>) : undefined}
      />
      <Flash sp={sp} />

      <form action={saveServiceAction} className="space-y-6">
        {svc ? <input type="hidden" name="id" value={svc.id} /> : null}

        <Panel className="space-y-5">
          <h2 className="font-serif text-xl">Dados do serviço</h2>
          <Field label="Nome do serviço">
            <input name="name" required maxLength={80} defaultValue={svc?.name ?? ''} className={field} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Categoria">
              <select name="category_id" defaultValue={svc?.category_id ?? ''} className={field}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.active ? '' : ' (desativada)'}</option>)}
              </select>
            </Field>
            <Field label="Ordem na lista" hint="Menor número aparece primeiro.">
              <input type="number" name="sort_order" min={-9999} max={9999} defaultValue={svc?.sort_order ?? 0} className={field} inputMode="numeric" />
            </Field>
          </div>
          <Field label="Descrição (opcional)" hint="Texto curto exibido no site.">
            <textarea name="description" rows={3} maxLength={1000} defaultValue={svc?.description ?? ''} className={field} />
          </Field>
          <ImageField
            name="photo_path" kind="servicos" label="Foto (opcional)"
            initialPath={svc?.photo_path ?? ''} initialUrl={mediaUrl(svc?.photo_path)}
          />
        </Panel>

        <Panel className="space-y-2">
          <h2 className="font-serif text-xl">Visibilidade</h2>
          <CheckField name="active" label="Ativo no site" hint="Desmarque para tirar o serviço do site sem apagar o cadastro." defaultChecked={svc?.active ?? true} />
        </Panel>

        <div className="flex flex-wrap gap-3">
          <SubmitButton>{isNew ? 'Criar serviço' : 'Salvar alterações'}</SubmitButton>
        </div>
      </form>

      {svc ? (
        <Panel className="mt-10 border-danger/30">
          <h2 className="font-serif text-xl">Excluir definitivamente</h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">
            Remove o serviço do cadastro. Para só tirá-lo do site por um tempo, desmarque “Ativo no site”.
          </p>
          <form action={deleteServiceAction} className="mt-3">
            <input type="hidden" name="id" value={svc.id} />
            <SubmitButton variant="danger" confirm={`Excluir definitivamente “${svc.name}”? Esta ação não pode ser desfeita.`} pendingText="Excluindo…">Excluir serviço</SubmitButton>
          </form>
        </Panel>
      ) : null}
    </>
  );
}

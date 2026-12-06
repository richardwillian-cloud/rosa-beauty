import type { Metadata } from 'next';
import { CheckField, Empty, Field, Flash, Notice, PageHeader, Panel, Section, field, type SP } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/ImageField';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { unwrap } from '@/server/admin/action';
import { requireAdmin } from '@/server/admin/guard';
import { mediaUrl } from '@/server/admin/storage';
import { serviceClient } from '@/server/supabase';
import { addGalleryItemAction, deleteGalleryItemAction, updateGalleryItemAction } from './actions';

export const metadata: Metadata = { title: 'Galeria' };

const CATEGORIES: [string, string][] = [
  ['cabelos', 'Cabelos'], ['loiros', 'Loiros'], ['transformacoes', 'Transformações'],
  ['mega-hair', 'Mega hair'], ['maquiagem', 'Maquiagem'], ['unhas', 'Unhas'], ['outros', 'Outros serviços'],
];

type Item = { id: string; category: string; title: string | null; alt_text: string; image_path: string; sort_order: number; active: boolean };

function CategorySelect({ value }: { value?: string }) {
  return (
    <select name="category" defaultValue={value ?? 'cabelos'} className={field}>
      {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

export default async function GaleriaPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const items = (unwrap(await serviceClient().from('gallery_items').select('id, category, title, alt_text, image_path, sort_order, active').order('sort_order').order('created_at', { ascending: false })) ?? []) as Item[];

  return (
    <>
      <PageHeader title="Galeria" intro="Fotos de trabalhos do salão, organizadas por categoria. Elas aparecem na página Galeria do site." />
      <Flash sp={sp} />
      <Notice tone="info" title="Sobre as fotos que já estão no site">
        As 4 fotos iniciais da galeria vêm do próprio código do site (arquivo src/content/images.ts). As fotos enviadas aqui aparecem <strong>antes</strong> delas. Só publique fotos de clientes que autorizaram o uso da imagem.
      </Notice>

      <div className="mt-8" />
      <Section title="Adicionar foto">
        <Panel className="max-w-2xl p-5 sm:p-6">
          <form action={addGalleryItemAction} className="grid gap-5">
            <ImageField name="image_path" kind="galeria" label="Foto (JPG, PNG ou WebP, até 5 MB)" required />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Categoria"><CategorySelect /></Field>
              <Field label="Título (opcional)"><input name="title" maxLength={80} className={field} /></Field>
            </div>
            <Field label="Texto alternativo" hint="Descreva a foto em uma frase. Leitores de tela e o Google usam esse texto.">
              <input name="alt_text" required maxLength={250} className={field} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Ordem" hint="Menor número aparece primeiro."><input name="sort_order" inputMode="numeric" defaultValue="0" className={field} /></Field>
              <CheckField name="active" label="Visível no site" defaultChecked />
            </div>
            <div><SubmitButton pendingText="Adicionando…">Adicionar à galeria</SubmitButton></div>
          </form>
        </Panel>
      </Section>

      <div className="mt-10" />
      <Section title={`Fotos cadastradas (${items.length})`}>
        {items.length === 0 ? (
          <Empty title="Nenhuma foto enviada ainda">As fotos iniciais do site continuam sendo exibidas na galeria.</Empty>
        ) : (
          <ul className="grid gap-5 lg:grid-cols-2">
            {items.map((it) => (
              <li key={it.id}>
                <Panel className="flex gap-4 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(it.image_path) ?? ''} alt={it.alt_text} loading="lazy" className="h-36 w-28 shrink-0 rounded-lg bg-blush/40 object-cover" />
                  <form action={updateGalleryItemAction} className="grid min-w-0 flex-1 gap-3">
                    <input type="hidden" name="id" value={it.id} />
                    <CategorySelect value={it.category} />
                    <input name="title" defaultValue={it.title ?? ''} placeholder="Título" aria-label="Título" maxLength={80} className={field} />
                    <input name="alt_text" defaultValue={it.alt_text} aria-label="Texto alternativo" required maxLength={250} className={field} />
                    <div className="flex flex-wrap items-center gap-3">
                      <input name="sort_order" defaultValue={it.sort_order} inputMode="numeric" aria-label="Ordem" className={`${field} !w-20`} />
                      <CheckField name="active" label="Visível" defaultChecked={it.active} />
                      <SubmitButton small variant="secondary" pendingText="Salvando…">Salvar</SubmitButton>
                    </div>
                  </form>
                </Panel>
                <form action={deleteGalleryItemAction} className="mt-2 text-right">
                  <input type="hidden" name="id" value={it.id} />
                  <SubmitButton small variant="danger" confirm="Remover esta foto da galeria? Não dá para desfazer." pendingText="Removendo…">Remover foto</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

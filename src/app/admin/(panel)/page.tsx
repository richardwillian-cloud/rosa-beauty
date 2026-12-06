import type { Metadata } from 'next';
import Link from 'next/link';
import { Flash, PageHeader, Panel, type SP } from '@/components/admin/ui';
import { requireAdmin } from '@/server/admin/guard';
import { serviceClient } from '@/server/supabase';

export const metadata: Metadata = { title: 'Painel' };

export default async function PainelPage({ searchParams }: { searchParams: Promise<SP> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const db = serviceClient();
  const [services, gallery, openDays] = await Promise.all([
    db.from('services').select('id', { count: 'exact', head: true }).eq('active', true),
    db.from('gallery_items').select('id', { count: 'exact', head: true }).eq('active', true),
    db.from('opening_hours').select('weekday', { count: 'exact', head: true }).eq('is_open', true),
  ]);

  const cards = [
    { href: '/admin/servicos', title: 'Serviços', value: services.count ?? 0, note: 'no site', text: 'Cadastre, organize e ative os serviços exibidos.' },
    { href: '/admin/funcionamento', title: 'Funcionamento', value: openDays.count ?? 0, note: 'dias abertos por semana', text: 'Dias, horários e datas especiais mostrados no site.' },
    { href: '/admin/galeria', title: 'Galeria', value: gallery.count ?? 0, note: 'fotos enviadas', text: 'Envie fotos dos trabalhos do salão.' },
  ];

  return (
    <>
      <PageHeader title={`Olá, ${admin.name.split(' ')[0]}`} intro="Aqui você mantém o conteúdo do site. Os agendamentos são feitos pelo WhatsApp do salão: o botão “Agendar” do site abre a conversa com a mensagem pronta." />
      <Flash sp={sp} />
      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group block">
            <Panel className="h-full p-6 transition-colors group-hover:bg-blush/30">
              <h2 className="font-serif text-2xl">{c.title}</h2>
              <p className="mt-3 font-serif text-5xl text-plum">{c.value}</p>
              <p className="text-sm text-ink-soft">{c.note}</p>
              <p className="mt-4 text-[0.95rem] text-ink-soft">{c.text}</p>
            </Panel>
          </Link>
        ))}
      </div>
    </>
  );
}

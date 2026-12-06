import type { ReactNode } from 'react';
import { Keepalive } from '@/components/admin/Keepalive';
import { Nav, type NavItem } from '@/components/admin/Nav';
import { requireAdmin } from '@/server/admin/guard';
import { logoutAction } from '../auth-actions';

const BASE: NavItem[] = [
  { href: '/admin', label: 'Painel' },
  { href: '/admin/servicos', label: 'Serviços' },
  { href: '/admin/funcionamento', label: 'Funcionamento' },
  { href: '/admin/galeria', label: 'Galeria' },
];

function LogoutButton({ className }: { className: string }) {
  return (
    <form action={logoutAction}>
      <button type="submit" className={className}>Sair</button>
    </form>
  );
}

export default async function PanelLayout({ children }: { children: ReactNode }) {
  // O layout NÃO é a barreira de segurança (cada página e ação confere de novo); aqui só montamos o menu.
  const admin = await requireAdmin();
  const items = admin.role === 'owner' ? [...BASE, { href: '/admin/equipe', label: 'Equipe' }] : BASE;

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Ir para o conteúdo
      </a>

      <header className="bg-ink text-cream lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <p className="font-serif text-xl leading-none">Rosa Beauty <span className="text-cream/60">· painel</span></p>
          <LogoutButton className="min-h-10 rounded-full border border-cream/30 px-4 text-sm text-cream hover:bg-white/10" />
        </div>
        <Nav items={items} variant="strip" />
      </header>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-ink px-4 py-7 text-cream lg:flex">
        <div>
          <p className="px-4 font-serif text-[1.65rem] leading-tight">Rosa Beauty<br />Concept</p>
          <p className="mb-7 mt-1 px-4 text-sm text-cream/60">Painel de gestão</p>
          <Nav items={items} variant="side" />
        </div>
        <div className="border-t border-white/10 px-4 pt-4">
          <p className="truncate text-sm text-cream/90">{admin.name}</p>
          <p className="mb-3 text-xs text-cream/55">{admin.role === 'owner' ? 'Proprietária' : 'Recepção'}</p>
          <LogoutButton className="min-h-10 rounded-full border border-cream/30 px-4 text-sm text-cream hover:bg-white/10" />
        </div>
      </aside>

      <main id="conteudo" className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <Keepalive />
    </div>
  );
}

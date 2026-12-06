'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type NavItem = { href: string; label: string };

function isActive(pathname: string, href: string) {
  return href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`);
}

/** Menu lateral no computador; no celular vira uma faixa rolável horizontal. */
export function Nav({ items, variant }: { items: NavItem[]; variant: 'side' | 'strip' }) {
  const pathname = usePathname();
  if (variant === 'strip') {
    return (
      <nav aria-label="Menu do painel" className="flex gap-1.5 overflow-x-auto px-4 pb-3 pt-1 lg:hidden">
        {items.map((it) => {
          const active = isActive(pathname, it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm ${
                active ? 'bg-cream text-ink' : 'bg-white/10 text-cream/90 hover:bg-white/20'
              }`}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav aria-label="Menu do painel" className="flex flex-col gap-0.5">
      {items.map((it) => {
        const active = isActive(pathname, it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? 'page' : undefined}
            className={`relative flex min-h-11 items-center rounded-lg px-4 text-[0.95rem] transition-colors ${
              active ? 'bg-white/12 text-white' : 'text-cream/80 hover:bg-white/8 hover:text-white'
            }`}
          >
            {active ? <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-gold" /> : null}
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

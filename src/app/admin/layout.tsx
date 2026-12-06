import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Painel interno: nunca indexar, nunca servir em cache estático.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Painel', template: '%s | Painel Rosa Beauty' },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

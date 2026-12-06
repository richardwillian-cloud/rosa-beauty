import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { currentAdmin } from '../supabase';

export type Admin = NonNullable<Awaited<ReturnType<typeof currentAdmin>>>;

/** Uma consulta por requisição (layout + página + ação compartilham o resultado). */
const loadAdmin = cache(() => currentAdmin());

/** Exige administradora ativa. Páginas E Server Actions chamam isto: actions são endpoints públicos. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await loadAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

/** Exige a dona (owner): configurações do salão e equipe. */
export async function requireOwner(): Promise<Admin> {
  const admin = await requireAdmin();
  if (admin.role !== 'owner') {
    redirect(`/admin?erro=${encodeURIComponent('Apenas a proprietária pode acessar essa área.')}`);
  }
  return admin;
}

import 'server-only';
import { serviceClient } from './supabase';
import { GALLERY, type GalleryCategory } from '@/content/images';
import { STATIC_CATEGORIES, STATIC_SERVICES } from '@/content/services';

export type PublicService = {
  id: string; slug: string; name: string; description: string | null; photo_path: string | null;
  category: { id: string; name: string; slug: string } | null;
};

const STATIC_PUBLIC_SERVICES: PublicService[] = STATIC_SERVICES.map((s, i) => {
  const c = STATIC_CATEGORIES.find((x) => x.slug === s.category)!;
  return { id: `static-${i}`, slug: s.slug, name: s.name, description: null, photo_path: null, category: { id: c.slug, name: c.name, slug: c.slug } };
});

/**
 * Serviços ativos do cadastro (painel). Se o banco não estiver configurado ou falhar,
 * devolve a lista da vitrine para o site nunca ficar sem serviços. Nunca há preço.
 */
export async function getPublicServices(): Promise<{ services: PublicService[]; fromDatabase: boolean }> {
  try {
    const { data, error } = await serviceClient().from('services')
      .select('id, slug, name, description, photo_path, sort_order, categories(id, name, slug, sort_order)')
      .eq('active', true).order('sort_order').order('name');
    if (error) throw new Error(error.message);
    return {
      fromDatabase: true,
      services: (data ?? []).map((s) => ({
        id: s.id, slug: s.slug, name: s.name, description: s.description, photo_path: s.photo_path,
        category: (s.categories as unknown as PublicService['category']) ?? null,
      })),
    };
  } catch {
    return { services: STATIC_PUBLIC_SERVICES, fromDatabase: false };
  }
}

// ---------------------------------------------------------------------
// Galeria pública (fotos iniciais do salão + fotos enviadas pelo painel)
// ---------------------------------------------------------------------

/** URL pública de um arquivo do bucket "site-media" (Supabase Storage). */
export function publicMediaUrl(path: string): string {
  // Caminho começando com "/" = arquivo do próprio site (public/); senão, objeto do Storage.
  if (path.startsWith('/')) return path;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
  return `${base}/storage/v1/object/public/site-media/${path.replace(/^\/+/, '')}`;
}

export type GalleryItem = {
  id: string;
  category: GalleryCategory;
  title: string;
  alt: string;
  src: string;
  /** Dimensões reais, quando conhecidas (fotos locais). Fotos do banco não têm: usar `fill` em 4/5. */
  width?: number;
  height?: number;
};

const GALLERY_CATEGORIES: GalleryCategory[] = ['cabelos', 'loiros', 'transformacoes', 'mega-hair', 'maquiagem', 'unhas', 'outros'];

const STATIC_GALLERY: GalleryItem[] = GALLERY.map((g, i) => ({
  id: `static-${i}`, category: g.category, title: g.title, alt: g.image.alt,
  src: g.image.src, width: g.image.width, height: g.image.height,
}));

/**
 * Itens ativos do painel (primeiro, na ordem definida) seguidos das fotos iniciais.
 * Se o banco estiver indisponível, devolve somente as fotos iniciais.
 */
export async function getGalleryItems(): Promise<GalleryItem[]> {
  try {
    const { data, error } = await serviceClient().from('gallery_items')
      .select('id, category, title, alt_text, image_path, sort_order')
      .eq('active', true).order('sort_order').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    const fromDb: GalleryItem[] = (data ?? [])
      .filter((r) => r.image_path && GALLERY_CATEGORIES.includes(r.category as GalleryCategory))
      .map((r) => ({
        id: `db-${r.id}`, category: r.category as GalleryCategory,
        title: (r.title as string | null) ?? '', alt: r.alt_text as string,
        src: publicMediaUrl(r.image_path as string),
      }));
    return [...fromDb, ...STATIC_GALLERY];
  } catch {
    return STATIC_GALLERY;
  }
}

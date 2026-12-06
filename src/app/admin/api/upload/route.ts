import { MAX_IMAGE_BYTES, MEDIA_KINDS, mediaUrl, uploadImage, type MediaKind } from '@/server/admin/storage';
import { errorMessage } from '@/server/admin/action';
import { currentAdmin } from '@/server/supabase';

export const dynamic = 'force-dynamic';

function sameOrigin(req: Request): boolean {
  try {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Envio de fotos pelo painel. Rota própria (e não Server Action) porque as fotos podem ter até 5 MB
 * e Server Actions limitam o corpo a 1 MB por padrão.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ erro: 'Requisição recusada.' }, 403);
  if (Number(req.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES + 512 * 1024) {
    return json({ erro: 'A imagem passa de 5 MB. Reduza o tamanho e tente de novo.' }, 413);
  }

  const admin = await currentAdmin();
  if (!admin) return json({ erro: 'Sessão expirada. Entre novamente.' }, 401);

  try {
    const form = await req.formData();
    const kind = String(form.get('kind') ?? '');
    const file = form.get('file');
    if (!(MEDIA_KINDS as readonly string[]).includes(kind) || !(file instanceof File)) {
      return json({ erro: 'Envio inválido.' }, 400);
    }
    const path = await uploadImage(kind as MediaKind, file);
    return json({ path, url: mediaUrl(path) });
  } catch (e) {
    return json({ erro: errorMessage(e) }, 400);
  }
}

import 'server-only';
import { randomUUID } from 'node:crypto';
import { env } from '../env';
import { serviceClient } from '../supabase';
import { UserError } from './action';

export const MEDIA_BUCKET = 'site-media';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MEDIA_KINDS = ['servicos', 'profissionais', 'galeria'] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/** Caminho gerado pelo próprio painel: pasta/uuid.ext. Qualquer outra coisa é recusada. */
export const MEDIA_PATH_RE = /^(servicos|profissionais|galeria)\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

export const mediaUrl = (path: string | null | undefined): string | null =>
  path ? `${env.supabaseUrl}/storage/v1/object/public/${MEDIA_BUCKET}/${path}` : null;

/** Descobre o tipo pelos primeiros bytes (não confia no Content-Type enviado pelo navegador). */
function sniff(buf: Buffer): { ext: 'jpg' | 'png' | 'webp'; mime: string } | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (buf.length > 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export async function uploadImage(kind: MediaKind, file: File): Promise<string> {
  if (file.size === 0) throw new UserError('Selecione uma imagem.');
  if (file.size > MAX_IMAGE_BYTES) throw new UserError('A imagem passa de 5 MB. Reduza o tamanho e tente de novo.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new UserError('Formato não aceito. Envie uma imagem JPG, PNG ou WebP.');
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const kindInfo = sniff(buf);
  if (!kindInfo) throw new UserError('O arquivo não parece ser uma imagem JPG, PNG ou WebP válida.');
  const path = `${kind}/${randomUUID()}.${kindInfo.ext}`;
  const { error } = await serviceClient().storage.from(MEDIA_BUCKET)
    .upload(path, buf, { contentType: kindInfo.mime, upsert: false, cacheControl: '31536000' });
  if (error) {
    console.error('[admin/upload]', error.message);
    throw new UserError('Não foi possível enviar a imagem. Tente novamente.');
  }
  return path;
}

/** Remove o arquivo antigo (melhor esforço: falhar aqui não deve travar a ação principal). */
export async function removeMedia(path: string | null | undefined): Promise<void> {
  if (!path || !MEDIA_PATH_RE.test(path)) return;
  try {
    await serviceClient().storage.from(MEDIA_BUCKET).remove([path]);
  } catch (e) {
    console.error('[admin/remove-media]', e);
  }
}

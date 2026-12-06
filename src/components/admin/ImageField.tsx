'use client';

import { useId, useRef, useState } from 'react';
import { btn, hint as hintCls } from './ui';

/**
 * Envia a foto para /admin/api/upload (limite de 5 MB não cabe em Server Action) e guarda o
 * caminho devolvido num campo oculto. Só o caminho vai no formulário final.
 */
export function ImageField({
  name, kind, initialPath, initialUrl, label = 'Foto', required = false,
}: {
  name: string;
  kind: 'servicos' | 'profissionais' | 'galeria';
  initialPath?: string | null;
  initialUrl?: string | null;
  label?: string;
  required?: boolean;
}) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(initialPath ?? '');
  const [url, setUrl] = useState(initialUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onPick(file: File | undefined) {
    if (!file) return;
    setErr('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErr('Formato não aceito. Envie uma imagem JPG, PNG ou WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('A imagem passa de 5 MB. Reduza o tamanho e tente de novo.');
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set('kind', kind);
      body.set('file', file);
      const res = await fetch('/admin/api/upload', { method: 'POST', body });
      const data = (await res.json().catch(() => ({}))) as { path?: string; url?: string; erro?: string };
      if (!res.ok || !data.path) {
        setErr(data.erro ?? 'Não foi possível enviar a imagem.');
        return;
      }
      setPath(data.path);
      setUrl(data.url ?? '');
    } catch {
      setErr('Sem conexão. Tente enviar a imagem de novo.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-nude bg-blush/30 text-center text-xs text-ink-soft">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- pré-visualização do arquivo enviado
            <img src={url} alt="Pré-visualização da foto escolhida" className="size-full object-cover" />
          ) : (
            <span className="px-2">Sem foto</span>
          )}
        </div>
        <div className="min-w-0">
          <input
            ref={fileRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => onPick(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <label htmlFor={inputId} className={`${btn.secondary} cursor-pointer focus-within:outline-2 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
              {busy ? 'Enviando…' : path ? 'Trocar foto' : 'Escolher foto'}
            </label>
            {path && !required ? (
              <button type="button" className={btn.ghost} onClick={() => { setPath(''); setUrl(''); }}>
                Remover foto
              </button>
            ) : null}
          </div>
          <p className={hintCls}>JPG, PNG ou WebP, até 5 MB.</p>
          {err ? <p role="alert" className="mt-1.5 text-sm text-danger">{err}</p> : null}
        </div>
      </div>
      <input type="hidden" name={name} value={path} />
    </div>
  );
}

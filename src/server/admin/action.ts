import 'server-only';
import { redirect, unstable_rethrow } from 'next/navigation';
import { z } from 'zod';

/** Erro com mensagem já pronta para a administradora. */
export class UserError extends Error {
  constructor(message: string) { super(message); this.name = 'UserError'; }
}

export class DbError extends Error {
  constructor(public readonly code: string | undefined, message: string) { super(message); this.name = 'DbError'; }
}

/** Desembrulha { data, error } do supabase-js, lançando DbError (com código do Postgres). */
export function unwrap<T>(res: { data: T | null; error: { message: string; code?: string } | null }): T {
  if (res.error) throw new DbError(res.error.code, res.error.message);
  return res.data as T;
}

export function errorMessage(e: unknown): string {
  if (e instanceof UserError) return e.message;
  if (e instanceof z.ZodError) return e.issues[0]?.message ?? 'Confira os campos e tente novamente.';
  if (e instanceof DbError) {
    if (e.code === '23503') {
      return 'Este registro está em uso e não pode ser excluído. Desative-o em vez de excluir.';
    }
    if (e.code === '23505') return 'Já existe um registro com esses dados.';
    if (e.code === '23514' || e.code === '22P02' || e.code === '22007' || e.code === '22008') {
      return 'Algum valor está fora do permitido. Confira os campos e tente novamente.';
    }
  }
  console.error('[admin]', e);
  return 'Não foi possível concluir a ação. Tente novamente em instantes.';
}

const BACK_RE = /^\/admin(\/[A-Za-z0-9\-_./]*)?(\?[A-Za-z0-9=&\-_%.:+]*)?$/;

/** Aceita só caminhos internos do painel (evita redirecionamento para sites externos). */
export function safeBack(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && BACK_RE.test(raw) && !raw.includes('//') ? raw : fallback;
}

export function withFlash(path: string, kind: 'ok' | 'erro', message: string): string {
  const [base, query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  params.delete('ok');
  params.delete('erro');
  params.set(kind, message);
  return `${base}?${params.toString()}`;
}

export type ActionResult = string | { message: string; to?: string };

/**
 * Executa a ação e redireciona com mensagem de sucesso (?ok=) ou de erro (?erro=).
 * O redirect fica FORA do try/catch (ele funciona lançando uma exceção especial).
 */
export async function runAction(back: string, fn: () => Promise<ActionResult>): Promise<never> {
  let target: string;
  try {
    const res = await fn();
    const message = typeof res === 'string' ? res : res.message;
    const to = typeof res === 'string' ? back : (res.to ?? back);
    target = withFlash(to, 'ok', message);
  } catch (e) {
    unstable_rethrow(e);
    target = withFlash(back, 'erro', errorMessage(e));
  }
  redirect(target);
}

/** FormData → objeto simples; campos repetidos viram array. */
export function formToObject(fd: FormData): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const key of new Set(fd.keys())) {
    const all = fd.getAll(key).filter((v): v is string => typeof v === 'string');
    out[key] = all.length > 1 ? all : (all[0] ?? '');
  }
  return out;
}

export function parseForm<S extends z.ZodType>(schema: S, fd: FormData): z.infer<S> {
  const parsed = schema.safeParse(formToObject(fd), { error: (iss) => z.locales.pt().localeError(iss) });
  if (!parsed.success) throw parsed.error;
  return parsed.data;
}

// ---- Blocos reutilizáveis de schema (mensagens em português) ----
export const idField = z.uuid({ error: 'Registro inválido.' });
export const backField = z.string().optional();

export const text = (label: string, max = 200) =>
  z.string({ error: `Informe ${label}.` }).trim().min(1, `Informe ${label}.`).max(max, `${label}: no máximo ${max} caracteres.`);

export const optText = (label: string, max = 500) =>
  z.string().trim().max(max, `${label}: no máximo ${max} caracteres.`).optional().transform((v) => (v ? v : null));

export const int = (label: string, min: number, max: number) =>
  z.string({ error: `Informe ${label}.` }).trim()
    .regex(/^-?\d+$/, `${label}: informe um número inteiro.`)
    .transform(Number)
    .pipe(z.number().min(min, `${label}: mínimo ${min}.`).max(max, `${label}: máximo ${max}.`));

/** Número opcional: vazio vira o padrão. */
export const intOr = (label: string, min: number, max: number, fallback: number) =>
  z.string().trim().optional().transform((v) => (v === undefined || v === '' ? String(fallback) : v)).pipe(int(label, min, max));

export const checkbox = z.string().optional().transform((v) => v === 'on' || v === '1' || v === 'true');

export const dateField = (label: string) =>
  z.string({ error: `Informe ${label}.` }).regex(/^\d{4}-\d{2}-\d{2}$/, `${label}: data inválida.`);
export const timeField = (label: string) =>
  z.string({ error: `Informe ${label}.` }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, `${label}: horário inválido (use HH:MM).`);

export const idList = z.union([z.string(), z.array(z.string())]).optional()
  .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]))
  .pipe(z.array(idField));

export function slugify(input: string): string {
  return input.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
}

/** "120,50" | "120.50" | "R$ 1.200,00" → centavos. Vazio → null. */
export function parseMoneyToCents(raw: string | undefined): number | null {
  const s = (raw ?? '').replace(/[R$\s]/g, '');
  if (!s) return null;
  const normalized = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) throw new UserError('Valor interno inválido. Use o formato 120,00.');
  const cents = Math.round(Number(normalized) * 100);
  if (cents > 100_000_00) throw new UserError('Valor interno muito alto.');
  return cents;
}

export const centsToInput = (cents: number | null | undefined) =>
  cents == null ? '' : (cents / 100).toFixed(2).replace('.', ',');

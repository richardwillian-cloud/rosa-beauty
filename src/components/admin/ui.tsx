import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Classes compartilhadas do painel. Ficam em um módulo para que todas as telas
 * tenham o mesmo aspecto sem repetir strings longas.
 */
export const field =
  'block w-full min-h-11 rounded-xl border border-nude bg-white px-3.5 py-2 text-[0.95rem] text-ink placeholder:text-ink-soft/70 focus:border-plum disabled:bg-blush/20 disabled:text-ink-soft';
export const label = 'mb-1.5 block text-sm font-medium text-ink';
export const hint = 'mt-1.5 text-[0.8125rem] leading-snug text-ink-soft';

const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50';
export const btn = {
  primary: `${btnBase} bg-plum text-cream hover:bg-ink`,
  secondary: `${btnBase} border border-plum/40 bg-white/60 text-plum hover:bg-blush/50`,
  ghost: `${btnBase} text-plum hover:bg-blush/40`,
  danger: `${btnBase} border border-danger/40 bg-white/60 text-danger hover:bg-danger hover:text-white`,
  small: 'min-h-9 px-3.5 text-[0.8125rem]',
};
export const btnSm = (v: keyof Omit<typeof btn, 'small'> = 'secondary') => `${btn[v]} ${btn.small}`;

export const card = 'rounded-2xl border border-line bg-white/75';
export const sectionTitle = 'font-serif text-2xl text-ink';

const tableCls = 'w-full min-w-[34rem] border-collapse text-left text-[0.9rem]';
export const th = 'border-b border-line px-3 py-2.5 text-xs font-medium text-ink-soft';
export const td = 'border-b border-line/70 px-3 py-3 align-top';

export const STATUS_LABEL: Record<string, string> = {
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  completed: 'Concluído',
  no_show: 'Faltou',
};

export const STATUS_STYLE: Record<string, string> = {
  confirmed: 'bg-blush/70 text-plum',
  cancelled: 'bg-ink/10 text-ink-soft line-through decoration-1',
  completed: 'bg-success/15 text-success',
  no_show: 'bg-danger/10 text-danger',
};


export type SP = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export function PageHeader({ title, intro, actions }: { title: string; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-5">
      <div className="min-w-0 max-w-2xl">
        <h1 className="font-serif text-[2rem] leading-tight sm:text-4xl">{title}</h1>
        {intro ? <p className="mt-1.5 text-[0.95rem] text-ink-soft">{intro}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** Mensagem de sucesso (?ok=) ou de erro (?erro=) deixada pela última ação. */
export function Flash({ sp }: { sp: SP }) {
  const ok = one(sp.ok);
  const erro = one(sp.erro);
  if (!ok && !erro) return null;
  return (
    <div
      role={erro ? 'alert' : 'status'}
      className={`mb-5 rounded-xl border px-4 py-3 text-[0.95rem] ${
        erro ? 'border-danger/30 bg-danger/10 text-danger' : 'border-success/30 bg-success/10 text-success'
      }`}
    >
      {(erro ?? ok ?? '').slice(0, 400)}
    </div>
  );
}

export function Notice({
  tone = 'warn', title, children,
}: { tone?: 'warn' | 'info'; title?: string; children: ReactNode }) {
  const cls = tone === 'warn' ? 'border-gold/40 bg-[#f6ead9] text-ink' : 'border-nude bg-blush/30 text-ink';
  return (
    <div className={`mb-5 rounded-xl border px-4 py-3 text-[0.92rem] leading-relaxed ${cls}`}>
      {title ? <p className="mb-0.5 font-medium">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}

export function Section({
  title, intro, children, id, actions,
}: { title: string; intro?: ReactNode; children: ReactNode; id?: string; actions?: ReactNode }) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl">{title}</h2>
          {intro ? <p className="mt-1 text-sm text-ink-soft">{intro}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${card} p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-nude bg-white/40 px-5 py-8 text-center">
      <p className="font-serif text-xl text-ink">{title}</p>
      {children ? <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{children}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status] ?? 'bg-blush/50 text-plum'}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function Pill({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'ok' | 'warn' | 'bad' }) {
  const cls = {
    plain: 'bg-blush/50 text-plum', ok: 'bg-success/15 text-success', warn: 'bg-[#f6ead9] text-[#7a5222]', bad: 'bg-danger/10 text-danger',
  }[tone];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

/** Tabela com rolagem horizontal própria (não estica a página no celular). */
export function TableWrap({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className={`${card} overflow-x-auto`} role="region" aria-label={label} tabIndex={0}>
      <table className={tableCls}>{children}</table>
    </div>
  );
}

export function Field({
  label, hint, children, className = '',
}: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-[0.8125rem] leading-snug text-ink-soft">{hint}</span> : null}
    </label>
  );
}

export function CheckField({
  name, label, defaultChecked, hint, value,
}: { name: string; label: ReactNode; defaultChecked?: boolean; hint?: ReactNode; value?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
      <input type="checkbox" name={name} value={value ?? 'on'} defaultChecked={defaultChecked} className="mt-1 size-5 shrink-0 accent-plum" />
      <span className="text-[0.95rem] leading-snug">
        {label}
        {hint ? <span className="mt-0.5 block text-[0.8125rem] text-ink-soft">{hint}</span> : null}
      </span>
    </label>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-block text-sm text-plum underline decoration-nude underline-offset-4 hover:decoration-plum">
      {children}
    </Link>
  );
}

export function LinkButton({ href, children, variant = 'secondary' }: { href: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <Link href={href} className={btn[variant]}>{children}</Link>;
}

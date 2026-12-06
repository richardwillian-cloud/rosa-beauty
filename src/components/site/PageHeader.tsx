import type { ReactNode } from "react";
import { h2Class, wrap } from "./ui";

/** Abertura das páginas internas: título grande, linha dourada fina e texto de apoio. */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className={`${wrap} py-14 sm:py-20`}>
        <h1 className={`${h2Class} rb-fade-up max-w-3xl text-[clamp(2.6rem,6vw,4.6rem)]`}>{title}</h1>
        <div aria-hidden className="mt-6 h-px w-14 bg-gold" />
        {lead ? <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-ink-soft">{lead}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}

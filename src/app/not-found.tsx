import type { Metadata } from "next";
import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { generalInquiryLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "@/components/site/icons";
import { SiteShell } from "@/components/site/SiteShell";
import { ScheduleButton } from "@/components/site/ScheduleButton";
import { wrap } from "@/components/site/ui";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <section className={`${wrap} py-24 sm:py-32`}>
        <div className="rb-fade-up max-w-2xl">
          <h1 className="font-serif text-[clamp(2.8rem,7vw,5rem)] font-light leading-[1.02]">Página não encontrada</h1>
          <div aria-hidden className="mt-6 h-px w-14 bg-gold" />
          <p className="mt-6 max-w-md text-[1.1rem] leading-relaxed text-ink-soft">
            O endereço pode ter mudado ou ter sido digitado errado. Volte para o início ou escolha um horário.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/">Voltar ao início</ButtonLink>
            <ScheduleButton variant="secondary" />
            <ExternalLink variant="ghost" href={generalInquiryLink()} target="_blank">
              <WhatsAppIcon className="size-5" />
              Falar no WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </ExternalLink>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

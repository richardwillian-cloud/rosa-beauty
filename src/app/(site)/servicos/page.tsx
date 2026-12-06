import { ExternalLink } from "@/components/ui/button";
import { generalInquiryLink } from "@/lib/whatsapp-links";
import { groupServices, loadServices } from "@/components/site/data";
import { WhatsAppIcon } from "@/components/site/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { ServiceCard } from "@/components/site/ServiceCard";
import { h2Class, wrap } from "@/components/site/ui";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Serviços",
  description: "Conheça os serviços do Rosa Beauty Concept, agende ou consulte valores pelo WhatsApp.",
  path: "/servicos",
});

function WhatsAppCta({ className = "" }: { className?: string }) {
  return (
    <ExternalLink variant="whatsapp" href={generalInquiryLink()} target="_blank" className={className}>
      <WhatsAppIcon className="size-5" />
      Consultar serviços pelo WhatsApp
      <span className="sr-only"> (abre em nova aba)</span>
    </ExternalLink>
  );
}

export default async function ServicosPage() {
  const { services, failed } = await loadServices();
  const groups = groupServices(services);

  return (
    <>
      <PageHeader
        title="Serviços"
        lead="Escolha um serviço para agendar ou consultar valores e detalhes pelo WhatsApp. A conversa abre com a mensagem pronta."
      >
        <WhatsAppCta />
      </PageHeader>

      <div className={`${wrap} py-14 sm:py-20`}>
        {groups.length === 0 ? (
          <div className="mx-auto max-w-xl border border-line bg-white/50 p-8 text-center sm:p-12">
            <h2 className="font-serif text-3xl">
              {failed ? "Não conseguimos carregar os serviços agora" : "Os serviços serão publicados em breve"}
            </h2>
            <p className="mt-4 text-ink-soft">
              {failed
                ? "Tente novamente em instantes. Se preferir, fale com a gente pelo WhatsApp."
                : "Enquanto isso, fale com a gente pelo WhatsApp e conheça tudo o que oferecemos."}
            </p>
            <WhatsAppCta className="mt-8" />
          </div>
        ) : (
          <>
            {groups.length > 1 ? (
              <nav aria-label="Categorias de serviços" className="mb-12 flex flex-wrap gap-2">
                {groups.map((g) => (
                  <a
                    key={g.slug}
                    href={`#${g.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-[0.95rem] hover:border-plum/50 hover:bg-blush/40"
                  >
                    {g.name}
                  </a>
                ))}
              </nav>
            ) : null}

            <div className="space-y-16 sm:space-y-20">
              {groups.map((g) => (
                <section key={g.slug} id={g.slug} aria-labelledby={`cat-${g.slug}`} className="scroll-mt-28">
                  <h2 id={`cat-${g.slug}`} className={`${h2Class} border-b border-gold/50 pb-4`}>{g.name}</h2>
                  <ul className="divide-y divide-line">
                    {g.services.map((s) => (
                      <ServiceCard key={s.id} service={s} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <div className="mt-20 border-t border-line pt-12 text-center">
              <p className="mx-auto max-w-lg font-serif text-2xl">Não encontrou o que procura?</p>
              <p className="mx-auto mt-3 max-w-md text-ink-soft">Conte para a gente o que você precisa e respondemos pelo WhatsApp.</p>
              <WhatsAppCta className="mt-6" />
            </div>
          </>
        )}
      </div>
    </>
  );
}

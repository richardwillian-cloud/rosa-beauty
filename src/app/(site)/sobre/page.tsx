import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { IMAGES } from "@/content/images";
import { fullAddress, SALON } from "@/lib/salon";
import { generalInquiryLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "@/components/site/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { SitePhoto } from "@/components/site/SitePhoto";
import { ScheduleButton } from "@/components/site/ScheduleButton";
import { h2Class, wrap } from "@/components/site/ui";

export const metadata = pageMetadata({
  title: "Sobre",
  description: `${SALON.name}, o espaço de ${SALON.owners[0]} e ${SALON.owners[1]} em ${SALON.address.district}, ${SALON.address.city}.`,
  path: "/sobre",
});

export default function SobrePage() {
  const [tamires, tais] = SALON.owners;
  return (
    <>
      <PageHeader
        title="Sobre o studio"
        lead={`${SALON.name} é o espaço de ${tamires} e ${tais} em ${SALON.address.district}, ${SALON.address.city}.`}
      />

      <section className="py-16 sm:py-24">
        <div className={`${wrap} grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20`}>
          {/* Fotos: duas em alturas diferentes, lado a lado */}
          <div className="order-last grid grid-cols-[1.15fr_0.85fr] items-start gap-4 sm:gap-6 lg:order-first">
            <SitePhoto image={IMAGES.fachada} sizes="(min-width:1024px) 28vw, 56vw" />
            <SitePhoto image={IMAGES.portrait} sizes="(min-width:1024px) 20vw, 40vw" className="mt-12 sm:mt-20" />
          </div>

          <div className="max-w-xl lg:pt-6">
            <h2 className={h2Class}>{tamires} e {tais}</h2>
            <div aria-hidden className="mt-6 h-px w-14 bg-gold" />
            <div className="mt-8 space-y-5 text-[1.0625rem] leading-relaxed text-ink-soft">
              <p>
                {tamires} e {tais} são as proprietárias do {SALON.physicalName}. Os dois nomes estão no letreiro da fachada,
                ao lado das iniciais RB em dourado.
              </p>
              <p>
                O studio fica na {fullAddress()}. Lá, paredes rosé com molduras brancas, poltronas e sofás em tom de ameixa e
                flores rosas formam o ambiente onde as clientes são recebidas.
              </p>
              <p>
                Os serviços, as profissionais e os horários disponíveis podem ser conferidos no site. Para tirar dúvidas antes
                de marcar, é só chamar no WhatsApp.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <ScheduleButton />
              <ExternalLink variant="whatsapp" href={generalInquiryLink()} target="_blank">
                <WhatsAppIcon className="size-5" />
                Conversar no WhatsApp
                <span className="sr-only"> (abre em nova aba)</span>
              </ExternalLink>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-blush/35 py-16 sm:py-20">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
          <p className="max-w-xl font-serif text-[1.7rem] font-light leading-snug text-ink">
            Quer ver o ambiente de perto? Conheça cada canto do studio.
          </p>
          <ButtonLink variant="secondary" href="/espaco">Conhecer o espaço</ButtonLink>
        </div>
      </section>
    </>
  );
}

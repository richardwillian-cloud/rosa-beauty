import { ExternalLink } from "@/components/ui/button";
import { mapsDirectionsUrl, mapsEmbedUrl, SALON } from "@/lib/salon";
import { generalInquiryLink } from "@/lib/whatsapp-links";
import { loadExtraOpenings, loadOpeningHours } from "@/components/site/data";
import { Hours } from "@/components/site/Hours";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "@/components/site/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { ScheduleButton } from "@/components/site/ScheduleButton";
import { wrap } from "@/components/site/ui";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Contato",
  description: `WhatsApp, Instagram, endereço, mapa e horários do ${SALON.name}, em ${SALON.address.district}, ${SALON.address.city}.`,
  path: "/contato",
});

const h3 = "font-serif text-[1.6rem] font-light leading-tight text-ink";

export default async function ContatoPage() {
  const [hours, extras] = await Promise.all([loadOpeningHours(), loadExtraOpenings()]);
  const a = SALON.address;

  return (
    <>
      <PageHeader
        title="Contato"
        lead="Agende seu horário, tire dúvidas e consulte valores pelo WhatsApp. A conversa abre com a mensagem pronta."
      >
        <div className="flex flex-wrap gap-3">
          <ExternalLink variant="whatsapp" href={generalInquiryLink()} target="_blank">
            <WhatsAppIcon className="size-5" />
            Conversar no WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </ExternalLink>
          <ScheduleButton variant="secondary" />
        </div>
      </PageHeader>

      <section className="py-14 sm:py-20">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16`}>
          <div className="space-y-12">
            <div>
              <h2 className={h3}>Endereço</h2>
              <address className="mt-4 flex gap-3 not-italic leading-relaxed text-ink-soft">
                <PinIcon className="mt-1 size-5 shrink-0 text-gold" />
                <span>
                  {SALON.physicalName}
                  <br />
                  {a.street}
                  <br />
                  {a.district}, {a.city} - {a.state}
                  <br />
                  CEP {a.zip}
                </span>
              </address>
              <ExternalLink variant="secondary" href={mapsDirectionsUrl()} target="_blank" className="mt-5">
                Abrir rota no Google Maps
                <span className="sr-only"> (abre em nova aba)</span>
              </ExternalLink>
            </div>

            <div>
              <h2 className={h3}>WhatsApp e Instagram</h2>
              <ul className="mt-3">
                <li>
                  <a
                    href={generalInquiryLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-3 underline-offset-4 hover:text-plum hover:underline"
                  >
                    <WhatsAppIcon className="size-5 text-[#25603f]" />
                    {SALON.whatsappDisplay}
                    <span className="sr-only"> no WhatsApp (abre em nova aba)</span>
                  </a>
                </li>
                <li>
                  <a
                    href={SALON.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-3 underline-offset-4 hover:text-plum hover:underline"
                  >
                    <InstagramIcon className="size-5 text-plum" />
                    {SALON.instagramHandle}
                    <span className="sr-only"> no Instagram (abre em nova aba)</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={h3}>Horários</h2>
              <Hours groups={hours} extras={extras} className="mt-3 max-w-sm leading-relaxed" />
            </div>
          </div>

          <div className="relative pb-3 pr-3 sm:pb-4 sm:pr-4">
            <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 border border-gold/60 sm:translate-x-4 sm:translate-y-4" />
            <iframe
              title={`Mapa com a localização do ${SALON.name}`}
              src={mapsEmbedUrl()}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="relative block h-[22rem] w-full border-0 bg-blush/50 sm:h-[30rem] lg:h-full lg:min-h-[34rem]"
            />
          </div>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { IMAGES } from "@/content/images";
import { SALON } from "@/lib/salon";
import { generalInquiryLink } from "@/lib/whatsapp-links";
import { getGalleryItems } from "@/server/catalog";
import { groupServices, loadServices } from "@/components/site/data";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "@/components/site/icons";
import { JsonLd } from "@/components/site/JsonLd";
import { pageMetadata, SITE_URL } from "@/components/site/seo";
import { FramedPhoto, SitePhoto } from "@/components/site/SitePhoto";
import { ScheduleButton } from "@/components/site/ScheduleButton";
import { h2Class, leadClass, wrap } from "@/components/site/ui";
import Image from "next/image";

export const dynamic = "force-dynamic";

const base = pageMetadata({
  title: "Beleza que inspira",
  description: `${SALON.name} em ${SALON.address.district}, ${SALON.address.city}. Conheça os serviços, o espaço e agende seu horário pelo WhatsApp.`,
  path: "/",
});
export const metadata = { ...base, title: { absolute: `${SALON.name} — Beleza que inspira` } };

export default async function HomePage() {
  const [{ services }, gallery] = await Promise.all([loadServices(), getGalleryItems()]);
  const groups = groupServices(services);
  const teaser = gallery.slice(0, 4);
  const a = SALON.address;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: SALON.name,
    alternateName: SALON.physicalName,
    url: SITE_URL,
    image: `${SITE_URL}${IMAGES.hero.src}`,
    telephone: `+${SALON.whatsappInternational}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${a.street}, ${a.district}`,
      addressLocality: a.city,
      addressRegion: a.state,
      postalCode: a.zip,
      addressCountry: "BR",
    },
    sameAs: [SALON.instagramUrl],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Abertura: texto à esquerda, foto alta (proporção original) à direita */}
      <section className="border-b border-line">
        <div className={`${wrap} grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-20`}>
          <div className="rb-fade-up">
            <h1 className="font-serif text-[clamp(3.4rem,9vw,7rem)] font-light leading-[0.95] tracking-tight text-ink">
              Beleza que inspira
            </h1>
            <div aria-hidden className="mt-8 h-px w-16 bg-gold" />
            <p className="mt-8 max-w-md text-[1.15rem] leading-relaxed text-ink-soft">
              {SALON.name}, o espaço de {SALON.owners[0]} e {SALON.owners[1]} em {a.district}, {a.city}. Conheça os serviços e
              escolha o seu horário.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ScheduleButton />
              <ExternalLink variant="whatsapp" href={generalInquiryLink()} target="_blank">
                <WhatsAppIcon className="size-5" />
                Conversar no WhatsApp
                <span className="sr-only"> (abre em nova aba)</span>
              </ExternalLink>
            </div>
            <p className="mt-8 flex items-start gap-2 text-[0.95rem] text-ink-soft">
              <PinIcon className="mt-0.5 size-5 shrink-0 text-gold" />
              <span>{a.street}, {a.district}, {a.city} - {a.state}</span>
            </p>
          </div>
          <FramedPhoto
            image={IMAGES.hero}
            priority
            sizes="(min-width:1024px) 42vw, 92vw"
            className="rb-fade-up mx-auto w-full max-w-[30rem] lg:ml-auto lg:max-w-[32rem]"
          />
        </div>
      </section>

      {/* Serviços (vindos do painel) */}
      <section className="py-20 sm:py-28">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
          <div>
            <h2 className={h2Class}>Nossos serviços</h2>
            <p className={`${leadClass} mt-5`}>
              Valores, detalhes dos procedimentos e horários disponíveis são confirmados pelo WhatsApp: é só tocar em
              agendar e a conversa abre com a mensagem pronta.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink variant="secondary" href="/servicos">Ver todos os serviços</ButtonLink>
            </div>
          </div>
          {groups.length > 0 ? (
            <ul className="divide-y divide-line border-y border-line">
              {groups.slice(0, 6).map((g) => (
                <li key={g.slug}>
                  <Link href={`/servicos#${g.slug}`} className="group flex min-h-16 flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                    <span className="font-serif text-[1.8rem] leading-tight group-hover:text-plum">{g.name}</span>
                    <span className="text-[0.95rem] text-ink-soft sm:max-w-[16rem] sm:text-right">
                      {g.services.slice(0, 3).map((s) => s.name).join(", ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="self-center border border-line bg-white/50 p-8">
              <p className="font-serif text-2xl">Em breve por aqui</p>
              <p className="mt-3 text-ink-soft">
                A lista de serviços está sendo atualizada. Enquanto isso, fale com a gente pelo WhatsApp e conheça tudo o que
                oferecemos.
              </p>
              <ExternalLink variant="whatsapp" href={generalInquiryLink()} target="_blank" className="mt-6">
                <WhatsAppIcon className="size-5" />
                Consultar serviços pelo WhatsApp
                <span className="sr-only"> (abre em nova aba)</span>
              </ExternalLink>
            </div>
          )}
        </div>
      </section>

      {/* O espaço: três retratos em alturas diferentes */}
      <section className="bg-blush/35 py-20 sm:py-28">
        <div className={wrap}>
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className={h2Class}>Um espaço em tons de rosé e ameixa</h2>
            <p className={leadClass}>
              Paredes rosé com molduras brancas, o letreiro dourado RB, poltronas e sofás em tom de ameixa e flores rosas recebem
              quem chega ao Studio Rosa Beauty.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 items-start gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            <SitePhoto image={IMAGES.space1} sizes="(min-width:1024px) 30vw, 50vw" />
            <SitePhoto image={IMAGES.space2} sizes="(min-width:1024px) 30vw, 50vw" className="lg:mt-16" />
            <SitePhoto image={IMAGES.space3} sizes="(min-width:1024px) 30vw, 50vw" className="col-span-2 mx-auto max-w-sm lg:col-span-1 lg:mt-6 lg:max-w-none" />
          </div>
          <div className="mt-10">
            <ButtonLink variant="secondary" href="/espaco">Conhecer o espaço</ButtonLink>
          </div>
        </div>
      </section>

      {/* Galeria */}
      {teaser.length > 0 ? (
        <section className="py-20 sm:py-28">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className={h2Class}>Galeria</h2>
              <ButtonLink variant="secondary" href="/galeria">Ver todas as fotos</ButtonLink>
            </div>
            <ul className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {teaser.map((item, i) => (
                <li key={item.id} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                  <Link href="/galeria" className="relative block aspect-[4/5] overflow-hidden bg-blush/50" aria-label={`Ver galeria: ${item.title || item.alt}`}>
                    <Image src={item.src} alt={item.alt} fill loading="lazy" sizes="(min-width:1024px) 22vw, 46vw" className="object-cover" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Chamada final */}
      <section className="border-t border-line bg-blush/35 py-20 sm:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
          <div>
            <h2 className={h2Class}>Reserve o seu horário</h2>
            <p className={`${leadClass} mt-5`}>
              Toque em agendar e a conversa abre no WhatsApp com a mensagem pronta: é só enviar e combinar o melhor dia e
              horário. Estamos também no Instagram.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ScheduleButton />
            <ExternalLink variant="secondary" href={SALON.instagramUrl} target="_blank">
              <InstagramIcon className="size-5" />
              Ver o Instagram
              <span className="sr-only"> (abre em nova aba)</span>
            </ExternalLink>
          </div>
        </div>
      </section>
    </>
  );
}

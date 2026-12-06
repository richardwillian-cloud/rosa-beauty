import { ButtonLink } from "@/components/ui/button";
import { IMAGES } from "@/content/images";
import { fullAddress, SALON } from "@/lib/salon";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { FramedPhoto, SitePhoto } from "@/components/site/SitePhoto";
import { ScheduleButton } from "@/components/site/ScheduleButton";
import { h2Class, wrap } from "@/components/site/ui";

export const metadata = pageMetadata({
  title: "O espaço",
  description: "Conheça o Studio Rosa Beauty: paredes rosé, letreiro dourado, poltronas em ameixa, flores rosas e a sala de unhas.",
  path: "/espaco",
});

const details = [
  "Letreiro dourado RB na parede",
  "Paredes rosé com molduras brancas",
  "Poltronas e sofás em tom de ameixa",
  "Flores rosas",
  "Aparador espelhado com decoração dourada",
  "Sala de unhas com espelho redondo e prateleiras de esmaltes",
  "Lavatório e cadeiras de atendimento",
];

export default function EspacoPage() {
  return (
    <>
      <PageHeader
        title="O espaço"
        lead={`Um studio em tons de rosé e ameixa, com detalhes em dourado e flores rosas. ${SALON.physicalName}, em ${SALON.address.district}.`}
      />

      {/* Recepção + lista de detalhes */}
      <section className="py-16 sm:py-24">
        <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
          <FramedPhoto image={IMAGES.hero} sizes="(min-width:1024px) 38vw, 90vw" className="mx-auto w-full max-w-[28rem] lg:mx-0" />
          <div className="max-w-xl">
            <h2 className={h2Class}>Ao entrar</h2>
            <div aria-hidden className="mt-6 h-px w-14 bg-gold" />
            <p className="mt-8 text-[1.0625rem] leading-relaxed text-ink-soft">
              A recepção reúne o letreiro dourado RB, as paredes rosé com molduras brancas, o sofá e as poltronas em ameixa e uma
              árvore de flores rosas. Ao fundo, as cadeiras de atendimento.
            </p>
            <h3 className="mt-10 font-serif text-2xl">O que você encontra</h3>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {details.map((d) => (
                <li key={d} className="py-3 text-[1.02rem]">{d}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Três retratos em alturas diferentes */}
      <section className="bg-blush/35 py-16 sm:py-24">
        <div className={wrap}>
          <h2 className={`${h2Class} max-w-2xl`}>Cantos do studio</h2>
          <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
            <figure>
              <SitePhoto image={IMAGES.space1} sizes="(min-width:1024px) 30vw, 50vw" />
              <figcaption className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-ink-soft">
                Parede com molduras rosé e letreiro dourado RB, sofá ameixa e árvore de flores rosas.
              </figcaption>
            </figure>
            <figure className="lg:mt-20">
              <SitePhoto image={IMAGES.space2} sizes="(min-width:1024px) 30vw, 50vw" />
              <figcaption className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-ink-soft">
                Aparador espelhado, banquetas ameixa e quadros de flores com moldura dourada.
              </figcaption>
            </figure>
            <figure className="col-span-2 mx-auto w-full max-w-sm lg:col-span-1 lg:mt-8 lg:max-w-none">
              <SitePhoto image={IMAGES.space3} sizes="(min-width:1024px) 30vw, 90vw" />
              <figcaption className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-ink-soft">
                Sala de unhas com espelho redondo, bancada de manicure e prateleiras de esmaltes.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-6`}>
          <div>
            <h2 className="font-serif text-[1.9rem] font-light leading-tight">Venha nos visitar</h2>
            <p className="mt-3 max-w-md text-ink-soft">{fullAddress()}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ScheduleButton />
            <ButtonLink variant="secondary" href="/contato">Como chegar</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

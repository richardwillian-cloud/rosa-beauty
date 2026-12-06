import Link from "next/link";
import { fullAddress, mapsDirectionsUrl, SALON } from "@/lib/salon";
import { generalInquiryLink, scheduleLink } from "@/lib/whatsapp-links";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "./icons";
import { NAV_LINKS } from "./nav";

const linkClass = "inline-flex min-h-11 items-center gap-2 text-cream/90 underline-offset-4 hover:text-white hover:underline";

export function SiteFooter() {
  const a = SALON.address;
  return (
    <footer className="mt-auto bg-plum text-cream">
      <div aria-hidden className="h-px bg-gold/70" />
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-16">
        <div>
          <p className="font-serif text-[2rem] font-light leading-tight text-white">{SALON.name}</p>
          <p className="mt-1 text-[0.95rem] text-cream/90">{SALON.physicalName}</p>
          <p className="mt-5 max-w-sm text-[0.98rem] leading-relaxed text-cream/90">
            O espaço de {SALON.owners[0]} e {SALON.owners[1]} em {a.district}, {a.city}. Beleza que inspira, em um ambiente
            sofisticado e acolhedor.
          </p>
        </div>

        <div>
          <h2 className="font-serif text-xl text-white">Fale com a gente</h2>
          <address className="mt-3 not-italic">
            <p className="flex gap-2 text-[0.98rem] leading-relaxed text-cream/90">
              <PinIcon className="mt-1 size-5 shrink-0" />
              <span>
                {a.street}
                <br />
                {a.district}, {a.city} - {a.state}
                <br />
                CEP {a.zip}
              </span>
            </p>
            <ul className="mt-2">
              <li>
                <a href={generalInquiryLink()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  <WhatsAppIcon className="size-5" />
                  WhatsApp {SALON.whatsappDisplay}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
              <li>
                <a href={SALON.instagramUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  <InstagramIcon className="size-5" />
                  {SALON.instagramHandle}
                  <span className="sr-only"> no Instagram (abre em nova aba)</span>
                </a>
              </li>
              <li>
                <a href={mapsDirectionsUrl()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Como chegar
                  <span className="sr-only"> (abre o Google Maps em nova aba)</span>
                </a>
              </li>
            </ul>
          </address>
          <span className="sr-only">{fullAddress()}</span>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="font-serif text-xl text-white">Navegue</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 lg:grid-cols-1">
            {NAV_LINKS.filter((l) => l.href !== "/").map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>{l.label}</Link>
              </li>
            ))}
            <li><a href={scheduleLink()} target="_blank" rel="noopener noreferrer" className={linkClass}>Agendar pelo WhatsApp<span className="sr-only"> (abre em nova aba)</span></a></li>
            <li><Link href="/privacidade" className={linkClass}>Política de privacidade</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/15">
        <p className="mx-auto w-full max-w-7xl px-5 py-6 text-[0.9rem] text-cream/85 sm:px-8">
          © {new Date().getFullYear()} {SALON.name}. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}

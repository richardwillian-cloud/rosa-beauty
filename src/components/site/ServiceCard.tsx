import type { PublicService } from "@/server/catalog";
import { publicMediaUrl } from "@/server/catalog";
import { ExternalLink } from "@/components/ui/button";
import { scheduleServiceLink, serviceInquiryLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "./icons";
import { SitePhoto } from "./SitePhoto";

/** Linha de serviço: nome, descrição (se houver) e as duas ações pelo WhatsApp. Nenhum preço é exibido. */
export function ServiceCard({ service }: { service: PublicService }) {
  const photo = service.photo_path
    ? { src: publicMediaUrl(service.photo_path), width: 4, height: 5, alt: "" }
    : null;
  return (
    <li className="grid gap-5 py-8 sm:grid-cols-[auto_1fr] sm:gap-8 lg:grid-cols-[auto_1fr_auto] lg:items-center">
      {photo ? (
        <div className="w-28 sm:w-32">
          <SitePhoto image={photo} ratio="4/5" sizes="128px" />
        </div>
      ) : null}
      <div className={photo ? "" : "sm:col-span-2 lg:col-span-1"}>
        <h3 className="font-serif text-[1.7rem] font-medium leading-tight">{service.name}</h3>
        {service.description ? <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">{service.description}</p> : null}
      </div>
      <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-1 lg:justify-end">
        <ExternalLink variant="whatsapp" href={scheduleServiceLink(service.name)} target="_blank">
          <WhatsAppIcon className="size-5" />
          Agendar
          <span className="sr-only"> {service.name} pelo WhatsApp (abre em nova aba)</span>
        </ExternalLink>
        <ExternalLink variant="secondary" href={serviceInquiryLink(service.name)} target="_blank">
          Consultar este serviço
          <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
        </ExternalLink>
      </div>
    </li>
  );
}

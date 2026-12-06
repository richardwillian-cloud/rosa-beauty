import type { ComponentProps } from "react";
import { ExternalLink } from "@/components/ui/button";
import { scheduleLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "./icons";

/**
 * Botão "Agendar horário": abre o WhatsApp do salão com a mensagem de agendamento preenchida.
 * Apenas abre a conversa; a cliente confere e toca em enviar.
 */
export function ScheduleButton({
  variant = "primary", className = "", children = "Agendar horário", ...props
}: Omit<ComponentProps<typeof ExternalLink>, "href">) {
  return (
    <ExternalLink variant={variant} className={className} {...props} href={scheduleLink()} target="_blank">
      <WhatsAppIcon className="size-5" />
      {children}
      <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
    </ExternalLink>
  );
}

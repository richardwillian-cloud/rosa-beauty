import { generalInquiryLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "./icons";

/** Botão flutuante discreto: apenas abre a conversa com a mensagem geral preenchida. */
export function WhatsAppFloat() {
  return (
    <a
      href={generalInquiryLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex size-[3.25rem] items-center justify-center rounded-full bg-[#25603f] text-white shadow-[0_8px_24px_-10px_rgb(56_45_48/0.6)] transition-colors hover:bg-[#1c4a31] sm:right-6"
    >
      <WhatsAppIcon className="size-7" />
      <span className="sr-only">Conversar pelo WhatsApp (abre em nova aba)</span>
    </a>
  );
}

import type { ReactNode } from "react";
import { ExternalLink } from "@/components/ui/button";
import { SALON } from "@/lib/salon";
import { buildWhatsAppLink } from "@/lib/whatsapp-links";
import { WhatsAppIcon } from "@/components/site/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMetadata } from "@/components/site/seo";
import { wrap } from "@/components/site/ui";

export const metadata = pageMetadata({
  title: "Política de privacidade",
  description: `Como o ${SALON.name} usa e protege os dados pessoais de quem fala com o salão pelo site, conforme a LGPD.`,
  path: "/privacidade",
});

const privacyMessage =
  "Olá! Gostaria de falar sobre meus dados pessoais no site do Rosa Beauty Concept (política de privacidade).";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-9 first:border-t-0 first:pt-0">
      <h2 id={id} className="font-serif text-[1.75rem] font-normal leading-tight">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

const listClass = "list-disc space-y-2 pl-6 marker:text-gold";

export default function PrivacidadePage() {
  return (
    <>
      <PageHeader
        title="Política de privacidade"
        lead="Explicamos de forma direta quais dados tratamos, por quê, por quanto tempo os guardamos e como você pode exercer seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018)."
      />

      <div className={`${wrap} py-14 sm:py-20`}>
        <div className="max-w-2xl">
          <Section id="quem" title="Quem é o responsável">
            <p>
              O responsável pelo tratamento dos dados é o {SALON.name} ({SALON.physicalName}), de {SALON.owners[0]} e{" "}
              {SALON.owners[1]}, em {SALON.address.district}, {SALON.address.city} - {SALON.address.state}. O contato para
              assuntos de privacidade é feito pelo WhatsApp do salão, indicado no fim desta página.
            </p>
          </Section>

          <Section id="dados" title="Quais dados coletamos">
            <p>
              O site <strong className="font-medium text-ink">não tem cadastro, login nem formulário</strong>: não pedimos nome,
              telefone, e-mail, CPF, endereço nem dados de pagamento.
            </p>
            <ul className={listClass}>
              <li>
                <strong className="font-medium text-ink">Conversa pelo WhatsApp:</strong> ao tocar em &ldquo;Agendar&rdquo; ou
                &ldquo;Consultar&rdquo;, o WhatsApp abre com uma mensagem pronta e <em>você decide se envia</em>. Se enviar, o
                salão recebe o seu número e o que você escrever, como em qualquer conversa de WhatsApp.
              </li>
              <li>
                <strong className="font-medium text-ink">Dados técnicos de acesso:</strong> como em qualquer site, o provedor de
                hospedagem pode registrar dados técnicos de acesso (endereço IP, navegador, data e hora) para segurança e
                funcionamento. Não usamos cookies de publicidade nem de rastreamento.
              </li>
            </ul>
          </Section>

          <Section id="finalidade" title="Para que usamos">
            <ul className={listClass}>
              <li>Responder às suas mensagens e combinar horários e valores pelo WhatsApp.</li>
              <li>Manter o site seguro e funcionando.</li>
            </ul>
            <p>Não vendemos nem compartilhamos seus dados para fins de publicidade.</p>
          </Section>

          <Section id="base-legal" title="Base legal">
            <p>
              Os dados da conversa são tratados a pedido seu, para atender ao que você solicitou (art. 7º, V, da LGPD), e com o
              seu <strong className="font-medium text-ink">consentimento</strong> ao enviar a mensagem. Você pode pedir a
              qualquer momento que apaguemos a conversa e os seus dados.
            </p>
          </Section>

          <Section id="compartilhamento" title="Com quem os dados passam">
            <p>
              A conversa fica no WhatsApp do salão e está sujeita aos termos e à política de privacidade do WhatsApp. O site é
              hospedado por um prestador de tecnologia que pode registrar os dados técnicos de acesso citados acima. Também
              podemos compartilhar dados quando uma lei ou ordem de autoridade exigir.
            </p>
          </Section>

          <Section id="retencao" title="Por quanto tempo guardamos">
            <p>
              Mantemos a conversa enquanto houver relação com o salão ou enquanto for necessário para cumprir obrigações legais.
              Se você pedir a exclusão, apagamos os dados, salvo os que precisarmos guardar por exigência legal.
            </p>
          </Section>

          <Section id="direitos" title="Seus direitos">
            <p>Pela LGPD, você pode pedir a qualquer momento:</p>
            <ul className={listClass}>
              <li>confirmação de que tratamos seus dados e acesso a eles;</li>
              <li>correção de dados incompletos ou desatualizados;</li>
              <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;</li>
              <li>eliminação dos dados tratados com base no seu consentimento;</li>
              <li>informação sobre com quem os dados foram compartilhados;</li>
              <li>retirada do consentimento.</li>
            </ul>
            <p>Se não ficar satisfeita com a resposta, pode recorrer à Autoridade Nacional de Proteção de Dados (ANPD).</p>
          </Section>

          <Section id="seguranca" title="Segurança">
            <p>
              Usamos conexão segura (HTTPS) e acesso restrito ao painel do salão. Nenhum sistema é totalmente livre de riscos; em
              caso de incidente relevante, avisaremos as pessoas afetadas conforme a lei.
            </p>
          </Section>

          <Section id="contato" title="Fale com a gente sobre seus dados">
            <p>
              Para exercer seus direitos ou tirar dúvidas, chame o salão no WhatsApp {SALON.whatsappDisplay}. Para sua
              segurança, podemos pedir que você confirme que é a titular do número antes de atender ao pedido.
            </p>
            <ExternalLink variant="whatsapp" href={buildWhatsAppLink(privacyMessage)} target="_blank">
              <WhatsAppIcon className="size-5" />
              Falar sobre meus dados
              <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
            </ExternalLink>
          </Section>

          <p className="border-t border-line pt-6 text-[0.95rem] text-ink-soft">
            Atualizada em 5 de dezembro de 2026. Podemos revisar esta política; a versão em vigor é sempre a desta página.
          </p>
        </div>
      </div>
    </>
  );
}

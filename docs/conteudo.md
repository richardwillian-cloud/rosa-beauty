# Conteúdo: fotos, textos e pendências

## Fotos
Todas as imagens do site são fotos reais enviadas pelas proprietárias, em `public/images/`:

| Arquivo | Uso |
|---|---|
| `hero/salao-recepcao.jpg` | topo da página inicial e imagem de compartilhamento |
| `space/*.jpg` | páginas Espaço, Sobre e Contato |
| `owners/retrato-blazer-preto.jpg` | página Sobre |
| `gallery/*.jpg` | galeria inicial (mega hair, mechas, maquiagem, atendimento) |

As referências ficam em `src/content/images.ts` (caminho, dimensões, texto alternativo). Para trocar: substitua o arquivo mantendo proporção e atualize largura/altura/`alt`. Fotos novas da galeria podem ser enviadas pelo painel em **Galeria** (aparecem antes das iniciais).

## Decisões confirmadas pelas proprietárias (02/12/2026)
- **Instagram:** `@rosabeautconcept` é o correto (já configurado em `src/lib/salon.ts`).
- **Fotos das proprietárias:** não é necessário identificar quem é Tamires e quem é Taís.
- **Imagem de clientes:** as clientes que aparecem nas fotos autorizaram o uso.
- **Política de privacidade:** será revisada pelas proprietárias.

## Pendências de conteúdo
1. **Política de privacidade** (`/privacidade`): texto-base. Revisar data, prazo de guarda dos dados e contato do responsável (de preferência com um advogado).
2. **Textos institucionais:** não foram inventados histórico, certificados ou números. Se quiserem incluir (tempo de mercado, formações), enviem os dados reais.
3. **Serviços:** descrições e fotos por serviço são opcionais; hoje só os nomes da vitrine estão cadastrados. Preços nunca aparecem.
4. **Preços:** por decisão do projeto, nunca aparecem no site.

## Onde mudar as coisas no código (modo sem painel)
| O que | Arquivo |
|---|---|
| Serviços e categorias da vitrine | `src/content/services.ts` |
| Dias e horário de funcionamento padrão, e datas especiais (ex.: segundas de dezembro) | `src/content/services.ts` (`STATIC_OPENING_HOURS`, `STATIC_SPECIAL_HOURS`) |
| Mensagens dos botões de WhatsApp (agendar, consultar) | `src/lib/whatsapp-links.ts` |
| Telefone, endereço, Instagram | `src/lib/salon.ts` |
| Fotos e galeria inicial | `src/content/images.ts` e `public/images/` |

Com o painel em uso, serviços, galeria e funcionamento passam a vir do banco; o código só serve de reserva.

# Rosa Beauty Concept — site premium

Site institucional do salão Rosa Beauty Concept (fachada: Studio Rosa Beauty) — Av. Automóvel Clube, 3249, loja 7,
Vilar dos Teles, São João de Meriti – RJ.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (opcional, só para o painel).

## Como funciona o agendamento

**Pelo WhatsApp.** Todos os botões "Agendar horário" / "Agendar" abrem `https://wa.me/5521996384647` com uma mensagem
pronta ("Gostaria de agendar um horário… poderiam me informar os dias e horários disponíveis?"). Nos serviços, a
mensagem já leva o nome do serviço. A cliente confere e toca em enviar; **o botão só abre a conversa**, nada é enviado
automaticamente. O salão recebe no WhatsApp de sempre: não há cadastro de clientes, login, código por SMS/WhatsApp nem
integração com API da Meta.

Os preços **não aparecem no site**: só pelo WhatsApp ("Consultar serviços" e "Consultar este serviço").

## O que tem

| Área | O que faz |
|---|---|
| Site público | Início, Serviços, Galeria, Sobre, Espaço, Contato, Privacidade; SEO (metadados, sitemap, robots, JSON-LD); botão flutuante de WhatsApp em todas as páginas; fotos reais do salão |
| Funcionamento | Terça a sábado, 08:00 às 18:00 (folga domingo e segunda) e "em dezembro, também abrimos às segundas" na página Contato |
| Painel `/admin` (opcional) | Serviços e categorias, galeria de fotos, dias e horários de funcionamento (com datas especiais) e equipe de acesso |

## Dois jeitos de usar

1. **Sem banco (o mais simples).** O site já vem completo: os 16 serviços da vitrine, as fotos, o horário de funcionamento e todos os botões de WhatsApp estão no código. Não precisa de Supabase nem de nenhuma chave. Para mudar um serviço ou horário, edite `src/content/services.ts` (e `src/content/images.ts` para fotos).
2. **Com painel (Supabase).** Cria um banco para as donas editarem serviços, fotos e horários sem mexer em código. Veja `docs/supabase.md`. Se o banco ficar fora do ar, o site continua funcionando com os dados do código.

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:3000
```

Para o painel, copie `.env.example` para `.env.local` e preencha (veja `docs/supabase.md`).

## Scripts

| Comando | Para quê |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` / `npm start` | build e execução de produção |
| `npm test` | testes automatizados (PostgreSQL real embutido — não precisa de Docker nem de Supabase) |
| `npm run typecheck` / `npm run lint` | TypeScript e ESLint |
| `npm run check` | tudo acima em sequência |

## Documentação

- [`docs/deploy.md`](docs/deploy.md) — publicar o site (Vercel) e domínio
- [`docs/supabase.md`](docs/supabase.md) — painel opcional: criar o Supabase, migrações, primeiro administrador
- [`docs/credenciais.md`](docs/credenciais.md) — o que é preciso em cada caminho
- [`docs/conteudo.md`](docs/conteudo.md) — trocar fotos, textos e pendências de conteúdo

## Testes

Cobrem: links de WhatsApp (número oficial, mensagem exata, nome do serviço codificado), regras do horário de
funcionamento exibido (terça a sábado; segundas de dezembro), migrações em Postgres real, RLS (público lê só o
catálogo ativo e nunca escreve; recepção x proprietária), limite de tentativas do login, auditoria e o cadastro
inicial dos serviços. **Não cobrem** o Supabase hospedado (Auth/Storage), que só se valida com as chaves reais.

## Estrutura

```
src/app/(site)      páginas públicas
src/app/admin       painel (login + telas protegidas)
src/server          Supabase e regras do painel (somente servidor)
src/components      interface (site e painel)
src/content         imagens, galeria inicial e serviços/horários padrão
supabase/           migrações SQL e cadastros iniciais (seed)
tests/              testes (vitest + PostgreSQL embutido)
```

## Segurança e privacidade (resumo)

- O site público não coleta dados pessoais: sem cadastro, sem login, sem formulário. A conversa acontece no WhatsApp.
- A chave `service_role` do Supabase só existe no servidor. RLS ativa: o público lê apenas catálogo e galeria ativos.
- Login do painel com limite de tentativas; ações do painel conferem a sessão de administrador no servidor.
- A política de `/privacidade` deve ser revisada pelas proprietárias.

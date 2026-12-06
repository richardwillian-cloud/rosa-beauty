# Publicação

Recomendado: **Vercel** (grátis para começar). Não precisa de banco nem de chaves para o site público.

## Passo a passo
1. Crie um repositório **privado** no GitHub e suba o código (`git init`, `git add .`, `git commit`, `git push`).
2. Em <https://vercel.com> → **Add New → Project** → importe o repositório. Framework: Next.js (detectado). Build: `npm run build`.
3. Em **Environment Variables**, cadastre `NEXT_PUBLIC_SITE_URL` com o endereço final (`https://seu-dominio.com.br`). Isso ajusta sitemap, SEO e links.
4. **Deploy.** A Vercel gera um endereço `.vercel.app` para testar.
5. Em **Settings → Domains**, adicione o domínio (registre em registro.br) e siga as instruções de DNS. O HTTPS é automático.

## Se for usar o painel
Cadastre também `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` e `APP_SECRET` (veja `docs/supabase.md`) e faça um novo deploy.

## Checklist antes de divulgar
- [ ] Página inicial, Serviços, Galeria, Sobre, Espaço e Contato abrem sem erro, no celular e no computador
- [ ] Botão **Agendar horário** (topo, rodapé, página de serviços) abre o WhatsApp do salão com a mensagem de agendamento
- [ ] Botão **Agendar** de um serviço abre o WhatsApp com o nome do serviço na mensagem
- [ ] **Consultar este serviço** e **Consultar serviços pelo WhatsApp** abrem as mensagens de consulta
- [ ] Nenhum preço aparece em lugar nenhum
- [ ] Página Contato mostra "Terça a sábado" e "Em dezembro, também abrimos às segundas"
- [ ] Endereço, Instagram (@rosabeautconcept) e mapa conferidos
- [ ] Política de privacidade revisada pelas proprietárias
- [ ] (Se usar painel) `/admin/login` entra e salvar um serviço aparece no site

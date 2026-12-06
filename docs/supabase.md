# Painel (Supabase) — opcional

O site funciona **sem** Supabase. Siga este guia só se as donas quiserem editar serviços, fotos e horários por um painel (`/admin`).

## 1. Criar a conta e o projeto
1. Acesse <https://supabase.com> e entre (pode usar o GitHub).
2. **New project** → organização, nome `rosa-beauty`, uma **senha forte do banco** (guarde num gerenciador) e a região **South America (São Paulo)**.
3. Aguarde alguns minutos até o projeto ficar pronto.

> O plano gratuito pausa projetos sem atividade por 7 dias (o painel tem uma rota de "keepalive", mas isso não substitui o plano Pro).
> Se o banco estiver pausado, o site continua funcionando com os dados do código.

## 2. Rodar as migrações
No Supabase: **SQL Editor → New query**. Cole e execute, **nesta ordem**, o conteúdo de:

1. `supabase/migrations/20261205000001_schema.sql` — tabelas (serviços, categorias, galeria, funcionamento, equipe)
2. `supabase/migrations/20261205000002_rls.sql` — políticas de segurança (RLS)
3. `supabase/migrations/20261205000003_supabase_grants.sql` — permissões e o bucket de imagens `site-media`
4. `supabase/seed.sql` — categorias e os 16 serviços da vitrine (rode **uma vez**; é idempotente)
5. `supabase/seed_funcionamento.sql` — folga domingo e segunda, abre terça a sábado (08:00–18:00) e **abre todas as segundas de dezembro de 2026**. Rode **uma vez**, antes de mexer em Funcionamento no painel (rodar de novo sobrescreve ajustes).

Cada um deve terminar com "Success". Se algo falhar, não siga: leia a mensagem e corrija antes de continuar.

## 3. Pegar as chaves
**Project Settings → API**:

| Variável | Onde |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave `anon` / publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | chave `service_role` / secret — **segredo, só no servidor** |
| `APP_SECRET` | você gera: `openssl rand -hex 32` |

## 4. Criar o primeiro administrador
1. **Authentication → Users → Add user → Create new user**: e-mail e senha (marque *Auto Confirm User*).
2. Copie o **User UID**.
3. No **SQL Editor**:

```sql
insert into admin_users (user_id, role, display_name)
values ('COLE-AQUI-O-USER-UID', 'owner', 'Nome da proprietária');
```

4. Entre em `https://seu-site/admin/login`. Novos acessos são criados em **Equipe** (só proprietária).

## 5. Autenticação
Em **Authentication → Sign In / Providers**, desative *Allow new users to sign up* para que ninguém crie conta sozinho.

## 6. Imagens
O bucket `site-media` é criado pela migração 3 (leitura pública; escrita só por administradores).

## O que o painel edita
- **Serviços:** nome, categoria, descrição, foto, ordem e se aparece no site. Não existe campo de preço.
- **Funcionamento:** dias e horários da semana e datas especiais (por exemplo, abrir numa segunda).
- **Galeria:** fotos de trabalhos, por categoria (aparecem antes das 4 fotos iniciais do site).
- **Equipe:** acessos ao painel.

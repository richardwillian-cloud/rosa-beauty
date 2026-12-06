# Credenciais e contas

## Para publicar o site (mínimo)
| O que | Para quê | Onde |
|---|---|---|
| Conta no GitHub | guardar o código | github.com |
| Conta na Vercel | hospedar o site | vercel.com |
| Domínio | endereço do site | registro.br |
| `NEXT_PUBLIC_SITE_URL` | endereço final (variável na Vercel) | você define |

**Não é preciso** Supabase, WhatsApp Business, API da Meta, e-mail transacional nem chaves de OTP: o agendamento é feito pelo WhatsApp comum do salão, (21) 99638-4647.

## Só se usar o painel `/admin`
| O que | Variável |
|---|---|
| Projeto Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Segredo do login | `APP_SECRET` (gere com `openssl rand -hex 32`) |

Segredos **nunca** vão para o código, para o repositório ou para variáveis `NEXT_PUBLIC_*` (exceto URL e chave `anon` do Supabase, que são públicas por desenho).

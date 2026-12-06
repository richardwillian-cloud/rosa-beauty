-- =====================================================================
-- Rosa Beauty Concept — esquema do site
-- O agendamento é feito pelo WhatsApp do salão: não há agenda, clientes,
-- códigos de acesso nem fila de avisos no banco. Aqui ficam apenas o
-- catálogo (sem preços), a galeria, os dias de funcionamento exibidos no
-- site e o acesso da equipe ao painel.
-- =====================================================================

create or replace function app_set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Funcionamento semanal exibido no site. weekday: 0 = domingo ... 6 = sábado.
-- Os dias começam FECHADOS: rode seed_funcionamento.sql ou ajuste no painel.
create table opening_hours (
  weekday smallint primary key check (weekday between 0 and 6),
  is_open boolean not null default false,
  open_time time not null default '08:00',
  close_time time not null default '18:00',
  check (close_time > open_time)
);
insert into opening_hours (weekday) select generate_series(0, 6);

-- Exceções por data (ex.: segundas de dezembro abertas, feriado fechado).
create table special_hours (
  day date primary key,
  is_open boolean not null,
  open_time time,
  close_time time,
  note text,
  check (not is_open or (open_time is not null and close_time is not null and close_time > open_time))
);

-- Catálogo (SEM preços: valores só são informados pelo WhatsApp).
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  photo_path text,
  active boolean not null default true,   -- aparece no site?
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger services_updated before update on services
  for each row execute function app_set_updated_at();

create table gallery_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in
    ('cabelos', 'loiros', 'transformacoes', 'mega-hair', 'maquiagem', 'unhas', 'outros')),
  title text,
  alt_text text not null,
  image_path text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Limite de tentativas (usado no login do painel).
create table rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

create or replace function app_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean
language plpgsql as $$
declare
  v_window timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits int;
begin
  insert into rate_limits (key, window_start, hits) values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = rate_limits.hits + 1
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;

create or replace function app_cleanup_expired() returns void
language sql as $$
  delete from rate_limits where window_start < now() - interval '1 day';
$$;

-- Administração e auditoria
create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('owner', 'staff')),
  display_name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id text,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  actor text,
  created_at timestamptz not null default now()
);
create index audit_log_table_idx on audit_log (table_name, created_at desc);

create or replace function app_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := to_jsonb(coalesce(new, old));
begin
  insert into audit_log (table_name, row_id, action, old_data, new_data, actor)
  values (
    tg_table_name,
    coalesce(rec ->> 'id', rec ->> 'weekday', rec ->> 'day', rec ->> 'user_id'),
    tg_op,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end,
    coalesce(nullif(current_setting('app.actor', true), ''),
             nullif(current_setting('request.jwt.claim.sub', true), ''))
  );
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['opening_hours', 'special_hours', 'categories', 'services', 'gallery_items', 'admin_users']
  loop
    execute format(
      'create trigger %I after insert or update or delete on %I
         for each row execute function app_audit()', t || '_audit', t);
  end loop;
end $$;

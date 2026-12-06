-- =====================================================================
-- Permissões específicas do Supabase. Seguro em Postgres puro: tudo é
-- condicionado à existência dos papéis/esquemas do Supabase.
-- =====================================================================

-- Funções internas: somente o servidor (service_role) executa.
-- (app_is_admin / app_is_owner continuam acessíveis: as políticas RLS as usam.)
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.prokind = 'f'
       and p.proname like 'app\_%'
       and p.proname not in ('app_is_admin', 'app_is_owner')
  loop
    execute format('revoke all on function %s from public', f.sig);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon', f.sig);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on function %s from authenticated', f.sig);
    end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('grant execute on function %s to service_role', f.sig);
    end if;
  end loop;
end $$;

-- Tabelas internas: nenhum privilégio para anon.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on rate_limits, admin_users, audit_log from anon;
  end if;
end $$;

-- Bucket público para as fotos do site (somente administradoras enviam).
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public)
    values ('site-media', 'site-media', true)
    on conflict (id) do nothing;

    execute $p$
      create policy site_media_admin_write on storage.objects for all to authenticated
        using (bucket_id = 'site-media' and public.app_is_admin())
        with check (bucket_id = 'site-media' and public.app_is_admin())
    $p$;
  end if;
end $$;

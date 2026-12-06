-- =====================================================================
-- RLS — negado por padrão.
-- * Público (anon/authenticated): lê SOMENTE catálogo ativo, galeria ativa e funcionamento.
-- * Administradoras (admin_users): escrevem catálogo, galeria e funcionamento.
-- * Somente a proprietária (owner): equipe e auditoria.
-- * rate_limits: sem política = só o servidor (service role).
-- =====================================================================

create or replace function app_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid() and active)
$$;

create or replace function app_is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid() and active and role = 'owner')
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'opening_hours', 'special_hours', 'categories', 'services', 'gallery_items',
    'rate_limits', 'admin_users', 'audit_log'
  ] loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

create policy categories_public_read on categories for select to anon, authenticated using (active);
create policy services_public_read on services for select to anon, authenticated using (active);
create policy gallery_public_read on gallery_items for select to anon, authenticated using (active);
create policy opening_hours_public_read on opening_hours for select to anon, authenticated using (true);
create policy special_hours_public_read on special_hours for select to anon, authenticated using (true);

do $$
declare t text;
begin
  foreach t in array array['opening_hours', 'special_hours', 'categories', 'services', 'gallery_items'] loop
    execute format(
      'create policy %I on %I for all to authenticated
         using (app_is_admin()) with check (app_is_admin())', t || '_admin_all', t);
  end loop;
end $$;

create policy admin_users_self_read on admin_users for select to authenticated
  using (user_id = auth.uid() or app_is_owner());
create policy admin_users_owner_write on admin_users for all to authenticated
  using (app_is_owner()) with check (app_is_owner());
create policy audit_owner_read on audit_log for select to authenticated using (app_is_owner());

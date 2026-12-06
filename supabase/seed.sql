-- =====================================================================
-- Cadastro inicial — rode UMA vez depois das migrações (veja docs/supabase.md).
-- Fonte: lista de serviços impressa na vitrine do Studio Rosa Beauty (foto da fachada).
-- Não contém preços. A organização em categorias é uma sugestão: edite em /admin/servicos.
--
-- Idempotente: pode ser executado de novo sem duplicar.
-- =====================================================================

insert into categories (name, slug, sort_order) values
  ('Cabelos', 'cabelos', 10),
  ('Maquiagem e sobrancelhas', 'maquiagem-e-sobrancelhas', 20),
  ('Estética', 'estetica', 30),
  ('Unhas e pés', 'unhas-e-pes', 40)
on conflict (slug) do nothing;

insert into services (category_id, name, slug, active, sort_order)
select c.id, v.name, v.slug, true, v.ord
  from (values
    ('cabelos', 'Mechas', 'mechas', 10),
    ('cabelos', 'Correção de cor', 'correcao-de-cor', 20),
    ('cabelos', 'Coloração', 'coloracao', 30),
    ('cabelos', 'Mega Hair', 'mega-hair', 40),
    ('cabelos', 'Corte', 'corte', 50),
    ('cabelos', 'Progressiva', 'progressiva', 60),
    ('cabelos', 'Coloração pessoal', 'coloracao-pessoal', 70),
    ('cabelos', 'Terapia capilar', 'terapia-capilar', 80),
    ('maquiagem-e-sobrancelhas', 'Maquiagem', 'maquiagem', 110),
    ('maquiagem-e-sobrancelhas', 'Designer de sobrancelhas', 'designer-de-sobrancelhas', 120),
    ('estetica', 'Limpeza de pele', 'limpeza-de-pele', 210),
    ('estetica', 'Estética', 'estetica', 220),
    ('unhas-e-pes', 'Manicure', 'manicure', 310),
    ('unhas-e-pes', 'Pedicure', 'pedicure', 320),
    ('unhas-e-pes', 'Nail designer', 'nail-designer', 330),
    ('unhas-e-pes', 'Podologia', 'podologia', 340)
  ) as v(cat, name, slug, ord)
  join categories c on c.slug = v.cat
on conflict (slug) do nothing;

-- =====================================================================
-- Funcionamento informado pelas proprietárias (02/12/2026).
-- Rode UMA vez, depois de seed.sql e antes de começar a usar o painel
-- (rodar de novo sobrescreve ajustes feitos em /admin/funcionamento).
--
--  * Folgas: todos os domingos e todas as segundas.
--  * Abre de terça a sábado, 08:00 às 18:00 (horário do briefing).
--  * Exceção: TODAS as segundas de dezembro de 2026 o salão abre (08:00 às 18:00).
--    Em janeiro as segundas voltam a ser folga automaticamente.
--
-- Isso define o funcionamento mostrado no site (página Contato). Os horários
-- exatos de cada atendimento são combinados pelo WhatsApp.
-- =====================================================================
update opening_hours
   set is_open = weekday in (2, 3, 4, 5, 6),   -- 0 = domingo, 1 = segunda
       open_time = '08:00',
       close_time = '18:00';

insert into special_hours (day, is_open, open_time, close_time, note)
select d::date, true, '08:00', '18:00', 'Segunda aberta em dezembro'
  from generate_series(date '2026-12-01', date '2026-12-31', interval '1 day') d
 where extract(dow from d) = 1
on conflict (day) do update
   set is_open = excluded.is_open, open_time = excluded.open_time,
       close_time = excluded.close_time, note = excluded.note;

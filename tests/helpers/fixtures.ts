import type { Pool } from 'pg';

/** Estado limpo entre testes: remove cadastros e volta o funcionamento ao padrão (tudo fechado). */
export async function resetCatalog(pool: Pool): Promise<void> {
  await pool.query(`
    truncate gallery_items, services, categories, special_hours, rate_limits, audit_log restart identity cascade;
    update opening_hours set is_open = false, open_time = '08:00', close_time = '18:00';
  `);
}

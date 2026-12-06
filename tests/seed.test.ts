import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startTestDb, type TestDb } from './helpers/db';

let db: TestDb;
const SEED = readFileSync(join(__dirname, '..', 'supabase', 'seed.sql'), 'utf8');

beforeAll(async () => { db = await startTestDb(); });
afterAll(async () => { await db.stop(); });

describe('seed.sql', () => {
  it('cadastra os serviços da vitrine, sem preço, e é idempotente', async () => {
    await db.pool.query(SEED);
    await db.pool.query(SEED);
    const r = await db.pool.query(`select count(*)::int n, count(*) filter (where active)::int active from services`);
    expect(r.rows[0]).toEqual({ n: 16, active: 16 });
    expect((await db.pool.query('select count(*)::int n from categories')).rows[0].n).toBe(4);
  });
  it('o cadastro do banco e a lista estática do site são os mesmos serviços', async () => {
    const { STATIC_SERVICES } = await import('@/content/services');
    const rows = (await db.pool.query(`select slug, name from services order by slug`)).rows;
    expect(rows).toEqual([...STATIC_SERVICES].map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.slug.localeCompare(b.slug)));
  });
});

describe('seed_funcionamento.sql', () => {
  const FUNC = readFileSync(join(__dirname, '..', 'supabase', 'seed_funcionamento.sql'), 'utf8');

  it('folga domingo e segunda, abre terça a sábado e é idempotente', async () => {
    await db.pool.query(FUNC);
    await db.pool.query(FUNC);
    const r = await db.pool.query('select weekday, is_open from opening_hours order by weekday');
    expect(r.rows.map((x) => x.is_open)).toEqual([false, false, true, true, true, true, true]);
  });

  it('abre todas as segundas de dezembro de 2026 (7, 14, 21 e 28) e só elas', async () => {
    const r = await db.pool.query(`select to_char(day,'YYYY-MM-DD') d, is_open from special_hours order by day`);
    expect(r.rows).toEqual([
      { d: '2026-12-07', is_open: true }, { d: '2026-12-14', is_open: true },
      { d: '2026-12-21', is_open: true }, { d: '2026-12-28', is_open: true },
    ]);
  });

  it('a lista estática do site (usada sem banco) é idêntica ao que o seed grava', async () => {
    const { STATIC_OPENING_HOURS, STATIC_SPECIAL_HOURS } = await import('@/content/services');
    const wk = (await db.pool.query(`select weekday, is_open, to_char(open_time,'HH24:MI') open_time, to_char(close_time,'HH24:MI') close_time from opening_hours order by weekday`)).rows;
    expect(wk).toEqual(STATIC_OPENING_HOURS);
    const sp = (await db.pool.query(`select to_char(day,'YYYY-MM-DD') as day, is_open from special_hours order by 1`)).rows;
    expect(sp).toEqual(STATIC_SPECIAL_HOURS);
  });
});

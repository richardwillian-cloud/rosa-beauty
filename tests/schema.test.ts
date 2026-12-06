import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { startTestDb, type TestDb } from './helpers/db';
import { resetCatalog } from './helpers/fixtures';

let db: TestDb;
beforeAll(async () => { db = await startTestDb(); }, 120000);
afterAll(async () => { await db.stop(); });
beforeEach(async () => { await resetCatalog(db.pool); });

const asRole = async (role: 'anon' | 'authenticated', sub: string | null, sql: string, params: unknown[] = []) => {
  const c = await db.pool.connect();
  try {
    await c.query('begin');
    await c.query(`set local role ${role}`);
    if (sub) await c.query(`select set_config('request.jwt.claim.sub', $1, true)`, [sub]);
    return await c.query(sql, params);
  } finally {
    await c.query('rollback').catch(() => {});
    c.release();
  }
};

describe('migrações', () => {
  it('aplicam em Postgres real e criam só o necessário para o site (sem agenda, clientes ou OTP)', async () => {
    expect((await db.pool.query('select count(*)::int n from opening_hours')).rows[0].n).toBe(7);
    const tables = (await db.pool.query(
      `select table_name from information_schema.tables where table_schema = 'public' order by 1`)).rows.map((r) => r.table_name);
    expect(tables).toEqual(['admin_users', 'audit_log', 'categories', 'gallery_items', 'opening_hours', 'rate_limits', 'services', 'special_hours']);
  });

  it('os dias começam fechados', async () => {
    const r = await db.pool.query('select count(*)::int n from opening_hours where is_open');
    expect(r.rows[0].n).toBe(0);
  });
});

describe('RLS: o público vê só o catálogo ativo', () => {
  beforeEach(async () => {
    await db.pool.query(`
      insert into categories (name, slug) values ('Cabelos','cabelos'), ('Oculta','oculta');
      update categories set active = false where slug = 'oculta';
      insert into services (name, slug, active) values ('Mechas','mechas',true), ('Antigo','antigo',false);
      insert into gallery_items (category, alt_text, image_path, active) values ('cabelos','ok','a.jpg',true), ('cabelos','off','b.jpg',false);
    `);
  });

  it('anônimo lê serviços, categorias e galeria ativos — nada de inativos', async () => {
    expect((await asRole('anon', null, 'select slug from services')).rows).toEqual([{ slug: 'mechas' }]);
    expect((await asRole('anon', null, 'select slug from categories')).rows).toEqual([{ slug: 'cabelos' }]);
    expect((await asRole('anon', null, 'select alt_text from gallery_items')).rows).toEqual([{ alt_text: 'ok' }]);
    expect((await asRole('anon', null, 'select count(*)::int n from opening_hours')).rows[0].n).toBe(7);
  });

  it('não existe coluna de preço em serviços', async () => {
    const cols = (await db.pool.query(`select column_name from information_schema.columns where table_name = 'services'`)).rows.map((r) => r.column_name);
    expect(cols.some((c) => /price|preco|valor/i.test(c))).toBe(false);
  });

  it('anônimo não escreve em nada e não lê tabelas internas', async () => {
    await expect(asRole('anon', null, `insert into services (name, slug) values ('x','x')`)).rejects.toThrow();
    await expect(asRole('anon', null, `update services set name = 'x'`)).resolves.toMatchObject({ rowCount: 0 });
    await expect(asRole('anon', null, 'select * from admin_users')).rejects.toThrow();
    await expect(asRole('anon', null, 'select * from audit_log')).rejects.toThrow();
    await expect(asRole('anon', null, 'select * from rate_limits')).rejects.toThrow();
  });

  it('anônimo não executa funções internas (app_rate_limit)', async () => {
    await expect(asRole('anon', null, `select app_rate_limit('k', 5, 60)`)).rejects.toThrow(/permission denied/);
    await expect(asRole('authenticated', null, `select app_rate_limit('k', 5, 60)`)).rejects.toThrow(/permission denied/);
  });
});

describe('RLS: administradoras', () => {
  const ADMIN = '00000000-0000-0000-0000-0000000000a1';
  const OWNER = '00000000-0000-0000-0000-0000000000a2';
  const OUTSIDER = '00000000-0000-0000-0000-0000000000a3';
  beforeEach(async () => {
    await db.pool.query(`
      delete from admin_users;
      insert into auth.users (id, email) values ('${ADMIN}','a@x'), ('${OWNER}','o@x'), ('${OUTSIDER}','z@x') on conflict do nothing;
      insert into admin_users (user_id, role, display_name) values ('${ADMIN}','staff','Recepção'), ('${OWNER}','owner','Dona');
    `);
  });

  it('recepção edita serviços, mas não vê a equipe nem a auditoria', async () => {
    const r = await asRole('authenticated', ADMIN, `insert into services (name, slug) values ('Novo','novo') returning id`);
    expect(r.rowCount).toBe(1);
    expect((await asRole('authenticated', ADMIN, 'select user_id from admin_users')).rows).toEqual([{ user_id: ADMIN }]);
    expect((await asRole('authenticated', ADMIN, 'select * from audit_log')).rowCount).toBe(0);
  });

  it('usuária autenticada que NÃO é admin não escreve nada', async () => {
    await expect(asRole('authenticated', OUTSIDER, `insert into services (name, slug) values ('x','x')`)).rejects.toThrow();
  });

  it('proprietária gerencia a equipe; recepção não', async () => {
    expect((await asRole('authenticated', OWNER, 'select user_id from admin_users')).rowCount).toBe(2);
    await expect(asRole('authenticated', ADMIN, `insert into admin_users (user_id, role, display_name) values ('${OUTSIDER}','owner','x')`)).rejects.toThrow();
  });
});

describe('limite de tentativas (login do painel)', () => {
  it('bloqueia depois do máximo dentro da janela', async () => {
    const results: boolean[] = [];
    for (let i = 0; i < 5; i++) results.push((await db.pool.query(`select app_rate_limit('admin-login:x', 3, 600) ok`)).rows[0].ok);
    expect(results).toEqual([true, true, true, false, false]);
  });
  it('chaves diferentes não se misturam', async () => {
    for (let i = 0; i < 4; i++) await db.pool.query(`select app_rate_limit('a', 3, 600)`);
    expect((await db.pool.query(`select app_rate_limit('b', 3, 600) ok`)).rows[0].ok).toBe(true);
  });
});

describe('auditoria', () => {
  it('registra criação e alteração de serviços', async () => {
    await db.pool.query(`insert into services (name, slug) values ('Mechas','mechas')`);
    await db.pool.query(`update services set name = 'Mechas Premium' where slug = 'mechas'`);
    const r = await db.pool.query(`select action from audit_log where table_name = 'services' order by id`);
    expect(r.rows.map((x) => x.action)).toEqual(['INSERT', 'UPDATE']);
  });
});

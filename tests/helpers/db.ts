import EmbeddedPostgres from 'embedded-postgres';
import { Pool, type PoolClient } from 'pg';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const PORT = 54000 + Math.floor(Math.random() * 900);

export type TestDb = {
  pool: Pool;
  stop: () => Promise<void>;
};

/** Sobe um Postgres REAL (conexões reais, concorrência real) e aplica as migrações. */
export async function startTestDb(): Promise<TestDb> {
  // Não criamos a pasta: o embedded-postgres a cria com o dono correto (necessário quando rodamos como root).
  const dir = join(tmpdir(), `rosa-pg-${process.pid}-${Date.now()}`);
  const server = new EmbeddedPostgres({
    databaseDir: dir,
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: false,
    createPostgresUser: true,
    onLog: () => {},
    onError: () => {},
  });
  await server.initialise();
  await server.start();
  await server.createDatabase('rosa_test');

  const pool = new Pool({
    host: 'localhost', port: PORT, user: 'postgres', password: 'postgres',
    database: 'rosa_test', max: 12,
  });

  // O desligamento do servidor de teste pode derrubar conexões ociosas: não é erro do código testado.
  pool.on('error', () => {});

  const files = [
    join(ROOT, 'tests/helpers/supabase-stub.sql'),
    ...readdirSync(join(ROOT, 'supabase/migrations'))
      .filter((f) => f.endsWith('.sql')).sort()
      .map((f) => join(ROOT, 'supabase/migrations', f)),
  ];
  for (const f of files) {
    try {
      await pool.query(readFileSync(f, 'utf8'));
    } catch (e) {
      throw new Error(`Falha aplicando ${f}: ${(e as Error).message}`);
    }
  }

  return {
    pool,
    stop: async () => {
      await pool.end();
      await server.stop();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export async function withClient<T>(pool: Pool, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try { return await fn(c); } finally { c.release(); }
}

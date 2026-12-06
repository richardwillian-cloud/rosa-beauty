import 'server-only';

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Variável de ambiente ausente: ${name}`);
  return v;
}

export const env = {
  get supabaseUrl() { return required('NEXT_PUBLIC_SUPABASE_URL'); },
  get supabaseAnonKey() { return required('NEXT_PUBLIC_SUPABASE_ANON_KEY'); },
  get supabaseServiceRoleKey() { return required('SUPABASE_SERVICE_ROLE_KEY'); },
  /** Segredo do servidor usado para proteger o limitador de tentativas do login do painel. */
  get appSecret() { return required('APP_SECRET'); },
  get siteUrl() { return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'; },
};

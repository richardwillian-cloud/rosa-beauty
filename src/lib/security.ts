import { createHmac } from 'node:crypto';

/** Hash (HMAC-SHA256) para guardar IP/e-mail no limitador de tentativas sem expor o valor original. */
export function hashIp(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('hex');
}

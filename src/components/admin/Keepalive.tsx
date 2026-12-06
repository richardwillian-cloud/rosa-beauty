'use client';

import { useEffect } from 'react';

/** Renova a sessão em segundo plano enquanto o painel está aberto (cookies só podem ser gravados em rotas de API). */
export function Keepalive() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState === 'visible') fetch('/admin/api/keepalive', { method: 'POST', cache: 'no-store' }).catch(() => {});
    };
    const id = window.setInterval(ping, 10 * 60 * 1000);
    document.addEventListener('visibilitychange', ping);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', ping); };
  }, []);
  return null;
}

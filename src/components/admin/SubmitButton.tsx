'use client';

import { useFormStatus } from 'react-dom';
import type { ReactNode } from 'react';
import { btn, btnSm } from './ui';

/**
 * Botão de envio: desabilita enquanto a ação roda (evita cliques duplos) e,
 * com `confirm`, pergunta antes de enviar (ações destrutivas).
 */
export function SubmitButton({
  children, variant = 'primary', small = false, confirm, pendingText = 'Salvando…', name, value, className = '',
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  small?: boolean;
  confirm?: string;
  pendingText?: string;
  name?: string;
  value?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const cls = small ? btnSm(variant) : btn[variant];
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-disabled={pending}
      className={`${cls} ${className}`}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? pendingText : children}
    </button>
  );
}

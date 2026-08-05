import React from 'react';
import { Card } from '../ui/Card';
import { Btn } from '../ui/Btn';
import { IconPause, IconAlertCircle } from '../ui/icons';

// TODO: set the real WhatsApp support link before going live
const SUPPORT_URL = 'https://wa.me/CAMBIAR';

const TITLES: Record<string, string> = {
  cuenta_inactiva:      'Tu cuenta está pausada',
  sin_autorizacion:     'Tu cuenta no está habilitada',
  cuenta_no_encontrada: 'No encontramos tu cuenta',
};

export interface AccountBlockedProps {
  estado?: string;
  mensaje?: string;
}

export function AccountBlocked({ estado, mensaje }: AccountBlockedProps) {
  const isPaused = estado === 'cuenta_inactiva';
  const title = (estado && TITLES[estado]) || 'No pudimos cargar tu cuenta';

  return (
    <div className="min-h-screen w-full bg-navy-900 flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-10 text-center">
        <div className={`mx-auto w-14 h-14 rounded-full grid place-items-center mb-6 ${isPaused ? 'bg-warnbg text-warn' : 'bg-paper-50 text-ink-500'}`}>
          {isPaused ? <IconPause size={24} stroke={1.5} /> : <IconAlertCircle size={24} stroke={1.5} />}
        </div>
        <h1 className="font-serif text-2xl text-navy-900">{title}</h1>
        <p className="mt-3 text-sm text-ink-500 leading-relaxed">{mensaje}</p>
        <div className="mt-8 flex flex-col gap-3">
          <Btn kind="gold" size="md" as="a" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
            Hablar con soporte
          </Btn>
          <Btn kind="ghost" size="sm" onClick={() => window.location.reload()}>
            Reintentar
          </Btn>
        </div>
      </Card>
    </div>
  );
}

export default AccountBlocked;

import React, { useEffect, useState } from 'react';
import { Card } from '../ui/Card';
import { Btn } from '../ui/Btn';
import { IconPause, IconAlertCircle, IconClock } from '../ui/icons';

import { supportUrl as SUPPORT_URL } from '../../lib/location';

const TITLES: Record<string, string> = {
  cuenta_inactiva:      'Tu cuenta está pausada',
  sin_autorizacion:     'Tu cuenta no está habilitada',
  cuenta_no_encontrada: 'No encontramos tu cuenta',
  snapshot_pendiente:   'Tu cuenta se está preparando',
};

const RECHEQUEO_S = 60;

export interface AccountBlockedProps {
  estado?: string;
  mensaje?: string;
}

export function AccountBlocked({ estado, mensaje }: AccountBlockedProps) {
  const isPaused = estado === 'cuenta_inactiva' || estado === 'snapshot_pendiente';
  const title = (estado && TITLES[estado]) || 'No pudimos cargar tu cuenta';
  // Si a la cuenta aún no se le aplicó la plantilla, se vuelve a comprobar sola.
  const auto = estado === 'snapshot_pendiente';
  const [faltan, setFaltan] = useState(RECHEQUEO_S);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setFaltan((s) => {
      if (s <= 1) { window.location.reload(); return RECHEQUEO_S; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [auto]);

  return (
    <div className="min-h-screen w-full bg-navy-900 flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-10 text-center">
        <div className={`mx-auto w-14 h-14 rounded-full grid place-items-center mb-6 ${isPaused ? 'bg-warnbg text-warn' : 'bg-paper-50 text-ink-500'}`}>
          {estado === 'snapshot_pendiente' ? <IconClock size={24} stroke={1.5} /> : isPaused ? <IconPause size={24} stroke={1.5} /> : <IconAlertCircle size={24} stroke={1.5} />}
        </div>
        <h1 className="font-serif text-2xl text-navy-900">{title}</h1>
        <p className="mt-3 text-sm text-ink-500 leading-relaxed">{mensaje}</p>
        {auto && (
          <p className="mt-4 text-xs text-ink-500" aria-live="polite">Volveremos a comprobar automáticamente en {faltan} s.</p>
        )}
        <div className="mt-8 flex flex-col gap-3">
          {SUPPORT_URL && (
            <Btn kind="gold" size="md" as="a" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
              Hablar con soporte
            </Btn>
          )}
          {estado === 'cuenta_no_encontrada' && (
            <Btn kind="gold" size="md" as="a" href={window.location.pathname}>
              Ingresar el ID de mi cuenta
            </Btn>
          )}
          <Btn kind="ghost" size="sm" onClick={() => window.location.reload()}>
            {auto ? 'Comprobar ahora' : 'Reintentar'}
          </Btn>
        </div>
      </Card>
    </div>
  );
}

export default AccountBlocked;

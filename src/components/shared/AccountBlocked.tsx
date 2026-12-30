import React, { useEffect, useState } from 'react';
import { Card } from '../ui/Card';
import { Btn } from '../ui/Btn';
import { IconPause, IconAlertCircle, IconClock, IconCheck, IconSpark, IconAlert } from '../ui/icons';
import { api } from '../../lib/api';
import { getLocationId, supportUrl as SUPPORT_URL } from '../../lib/location';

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

interface RespuestaActivacion { listo?: boolean; enviado?: boolean; yaSolicitado?: boolean; desde?: string }
type Fase = 'inicial' | 'enviando' | 'enviado' | 'error';

const claveActivacion = () => `onboarding:activacion:${getLocationId() ?? ''}`;
const haceCuanto = (iso: string) => {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  return `hace ${h} h`;
};

/** La subcuenta aún no tiene el snapshot: el cliente avisa a la agencia con un clic y la página sigue sola. */
function ActivarCuenta() {
  const [desde, setDesde] = useState<string | null>(() => localStorage.getItem(claveActivacion()));
  const [fase, setFase] = useState<Fase>(desde ? 'enviado' : 'inicial');
  const [error, setError] = useState('');

  const activar = async () => {
    if (fase === 'enviando') return;
    setFase('enviando');
    setError('');
    try {
      const r = await api.process<RespuestaActivacion>({ trigger: 'solicitar_activacion', locationId: getLocationId() ?? '' });
      if (r.listo) { window.location.reload(); return; }
      const cuando = r.desde || new Date().toISOString();
      localStorage.setItem(claveActivacion(), cuando);
      setDesde(cuando);
      setFase('enviado');
    } catch (e) {
      setError((e as Error).message || 'No pudimos enviar la solicitud. Intenta de nuevo.');
      setFase('error');
    }
  };

  const pasos = [
    { t: 'Solicitas la activación', hecho: fase === 'enviado' },
    { t: 'Nuestro equipo prepara tu cuenta', hecho: false, actual: fase === 'enviado' },
    { t: 'Continúas tu onboarding aquí mismo', hecho: false },
  ];

  return (
    <div className="mt-7 text-left">
      <ol className="space-y-3 mb-6">
        {pasos.map((p, i) => (
          <li key={p.t} className="flex items-center gap-3 text-sm">
            <span className={`grid place-items-center w-7 h-7 rounded-full border-2 flex-shrink-0 text-xs font-semibold ${
              p.hecho ? 'bg-[#1f7a5a] border-[#6FD6A8] text-white'
                : p.actual ? 'border-gold-300 text-gold-200 animate-pulse'
                  : 'border-white/20 text-paper-300'}`}>
              {p.hecho ? <IconCheck size={13} stroke={3} /> : i + 1}
            </span>
            <span className={p.hecho || p.actual ? 'text-paper-50' : 'text-ink-500'}>{p.t}</span>
          </li>
        ))}
      </ol>

      {fase === 'enviado' && desde ? (
        <div role="status" className="rounded-2xl border border-[#6FD6A8]/40 bg-[#0d2e28]/85 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-paper-50">
            <IconCheck size={15} stroke={3} className="text-[#8BE3BC]" /> ¡Solicitud enviada!
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#B9EBD3]">
            Avisamos al equipo de Marcelo CRM {haceCuanto(desde)}. Normalmente tu cuenta queda lista en pocos minutos
            en horario laboral. No tienes que hacer nada más: esta página continuará sola.
          </p>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={activar}
            disabled={fase === 'enviando'}
            className="brillo w-full h-14 rounded-xl bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 text-navy-900 font-semibold flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(227,192,106,0.6)] hover:scale-[1.015] active:scale-[0.98] transition-transform disabled:opacity-60 disabled:cursor-wait"
          >
            {fase === 'enviando'
              ? <><span className="h-4 w-4 rounded-full border-2 border-navy-900/30 border-t-navy-900 animate-spin" /> Enviando solicitud…</>
              : <><IconSpark size={17} /> Activar mi cuenta</>}
          </button>
          <p className="mt-2.5 text-xs text-center text-ink-500">Con un clic avisamos al equipo para que termine de prepararla.</p>
          {fase === 'error' && (
            <p role="alert" className="mt-3 flex items-start gap-1.5 text-xs text-warn">
              <IconAlert size={13} stroke={2.5} className="mt-0.5 flex-shrink-0" /> {error}
            </p>
          )}
        </>
      )}
    </div>
  );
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
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <Card className="borde-dorado w-full max-w-md p-7 sm:p-10 text-center rounded-3xl">
        <div className={`mx-auto w-14 h-14 rounded-full grid place-items-center mb-6 ${isPaused ? 'bg-warnbg text-warn' : 'bg-paper-50 text-ink-500'}`}>
          {estado === 'snapshot_pendiente' ? <IconClock size={24} stroke={1.5} /> : isPaused ? <IconPause size={24} stroke={1.5} /> : <IconAlertCircle size={24} stroke={1.5} />}
        </div>
        <h1 className="font-serif text-3xl text-navy-900">{title}</h1>
        <p className="mt-3 text-sm text-ink-500 leading-relaxed">
          {auto ? 'A tu cuenta le falta la configuración inicial de Marcelo CRM. En cuanto quede lista podrás continuar aquí mismo.' : mensaje}
        </p>
        {auto && <ActivarCuenta />}
        {auto && (
          <p className="mt-5 text-xs text-ink-500" aria-live="polite">Comprobamos de nuevo automáticamente en {faltan} s.</p>
        )}
        <div className="mt-6 flex flex-col gap-3">
          {estado === 'cuenta_no_encontrada' && (
            <Btn kind="gold" size="md" as="a" href={window.location.pathname}>
              Ingresar el ID de mi cuenta
            </Btn>
          )}
          {SUPPORT_URL && (
            <Btn kind={auto ? 'outline' : 'gold'} size="md" as="a" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
              Hablar con soporte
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
